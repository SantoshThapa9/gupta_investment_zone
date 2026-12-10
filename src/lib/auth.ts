import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { saveGoogleUser } from "@/lib/users";
import { createSupabaseClient } from "@/lib/supabase";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getVerifiedTokenSubject(idToken: string): string | null {
  const payload = idToken.split(".")[1];
  if (!payload) return null;

  try {
    const claims: unknown = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    );
    return isRecord(claims) && typeof claims.sub === "string"
      ? claims.sub
      : null;
  } catch {
    return null;
  }
}

const secureCookie = process.env.NODE_ENV === "production";
const appCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: secureCookie,
};

const authOptions: NextAuthConfig = {
  cookies: {
    sessionToken: {
      name: "giz.authjs.session-token",
      options: appCookieOptions,
    },
    callbackUrl: {
      name: "giz-landing.authjs.callback-url",
      options: appCookieOptions,
    },
    csrfToken: {
      name: "giz-landing.authjs.csrf-token",
      options: appCookieOptions,
    },
    pkceCodeVerifier: {
      name: "giz-landing.authjs.pkce.code_verifier",
      options: { ...appCookieOptions, maxAge: 60 * 15 },
    },
    state: {
      name: "giz-landing.authjs.state",
      options: { ...appCookieOptions, maxAge: 60 * 15 },
    },
    nonce: {
      name: "giz-landing.authjs.nonce",
      options: appCookieOptions,
    },
    webauthnChallenge: {
      name: "giz-landing.authjs.challenge",
      options: { ...appCookieOptions, maxAge: 60 * 15 },
    },
  },
  providers: [
    Credentials({
      id: "email-password",
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string"
            ? credentials.password
            : "";
        if (!email || !password) return null;

        try {
          const { data, error } = await createSupabaseClient().auth.signInWithPassword({
            email,
            password,
          });
          if (error || !data.user?.email) return null;

          const user = data.user;
          const googleIdentity = user.identities?.find(
            (identity) => identity.provider === "google",
          );
          const identityData = googleIdentity?.identity_data;
          const metadata = user.user_metadata;
          const googleId =
            (isRecord(identityData) && typeof identityData.sub === "string"
              ? identityData.sub
              : null) ??
            (isRecord(metadata) && typeof metadata.sub === "string"
              ? metadata.sub
              : null);

          return {
            id: googleId ?? user.id,
            email: user.email,
            name:
              (isRecord(metadata) && typeof metadata.full_name === "string"
                ? metadata.full_name
                : null) ??
              (isRecord(metadata) && typeof metadata.name === "string"
                ? metadata.name
                : null),
          };
        } catch (error) {
          console.error("Email/password authentication through Supabase failed", error);
          return null;
        }
      },
    }),
    Credentials({
      id: "google-sign-in",
      name: "Google",
      credentials: {
        idToken: { label: "Google ID token", type: "text" },
      },
      async authorize(credentials) {
        const idToken = credentials?.idToken;
        if (typeof idToken !== "string" || !idToken) return null;

        try {
          const supabase = createSupabaseClient();
          const { data, error } = await supabase.auth.signInWithIdToken({
            provider: "google",
            token: idToken,
          });
          if (error) {
            console.error("Supabase rejected the Google sign-in credential", error.message);
            return null;
          }

          const user = data.user;
          if (!user?.email) return null;

          const googleIdentity = user.identities?.find(
            (identity) => identity.provider === "google",
          );
          const identityData = googleIdentity?.identity_data;
          const metadata = user.user_metadata;
          // Supabase validated this token; its subject preserves existing Google-based user IDs.
          const googleId =
            (isRecord(identityData) && typeof identityData.sub === "string"
              ? identityData.sub
              : null) ??
            (isRecord(metadata) && typeof metadata.sub === "string"
              ? metadata.sub
              : null) ??
            getVerifiedTokenSubject(idToken);
          if (!googleId) {
            console.error("Supabase Google user identity is missing its subject");
            return null;
          }

          const authenticatedUser = {
            id: googleId,
            email: user.email,
            name:
              (isRecord(metadata) && typeof metadata.full_name === "string"
                ? metadata.full_name
                : null) ??
              (isRecord(metadata) && typeof metadata.name === "string"
                ? metadata.name
                : null),
            image:
              isRecord(metadata) && typeof metadata.avatar_url === "string"
                ? metadata.avatar_url
                : null,
          };
          try {
            await saveGoogleUser({
              googleId,
              name: authenticatedUser.name,
              email: user.email,
            });
          } catch (error) {
            console.error("Google user profile persistence failed", error);
          }

          return authenticatedUser;
        } catch (error) {
          console.error("Google authentication through Supabase failed", error);
          return null;
        }
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  callbacks: {
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
};

export const {
  handlers: { GET, POST },
  auth,
} = NextAuth(authOptions);
