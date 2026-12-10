"use client";

import Script from "next/script";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { signIn } from "next-auth/react";
import { createSupabaseClient } from "@/lib/supabase";

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleButtonOptions {
  type: "standard";
  theme: "outline";
  size: "large";
  text: "continue_with";
  shape: "rectangular";
  logo_alignment: "left";
  width: number;
}

interface GoogleIdentityServices {
  initialize(options: {
    client_id: string;
    use_fedcm_for_button: boolean;
    callback: (response: GoogleCredentialResponse) => void;
  }): void;
  renderButton(element: HTMLElement, options: GoogleButtonOptions): void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: GoogleIdentityServices;
      };
    };
  }
}

const AuthDialogContext = createContext<(() => void) | null>(null);

export function useAuthDialog(): () => void {
  const openDialog = useContext(AuthDialogContext);
  if (!openDialog) {
    throw new Error("useAuthDialog must be used within AuthProvider");
  }
  return openDialog;
}

export default function AuthProvider({
  clientId,
  children,
}: {
  clientId: string;
  children: React.ReactNode;
}) {
  const [scriptReady, setScriptReady] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initializedRef = useRef(false);
  const googleButtonRef = useRef<HTMLDivElement>(null);

  const authenticateGoogle = useCallback(async (credential: string) => {
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await signIn("google-sign-in", {
        idToken: credential,
        redirect: false,
        callbackUrl: window.location.href,
      });

      if (result?.error) {
        throw new Error(
          "Google sign-in failed. Check the Google provider settings in Supabase Auth.",
        );
      }

      if (!result?.error) {
        window.location.href = "/";
      }
    } catch (error) {
      setIsSubmitting(false);
      setError(
        error instanceof Error
          ? error.message
          : "Google sign-in could not be completed. Please try again.",
      );
    }
  }, []);

  useEffect(() => {
    if (!clientId || !scriptReady || initializedRef.current) return;

    const googleId = window.google?.accounts.id;
    if (!googleId) return;

    googleId.initialize({
      client_id: clientId,
      use_fedcm_for_button: false,
      callback: (response) => {
        if (!response.credential) {
          setError("Google did not return a sign-in credential.");
          return;
        }
        void authenticateGoogle(response.credential);
      },
    });
    initializedRef.current = true;
  }, [authenticateGoogle, clientId, scriptReady]);

  useEffect(() => {
    const element = googleButtonRef.current;
    const googleId = window.google?.accounts.id;
    if (!isOpen || !initializedRef.current || !element || !googleId) return;

    element.replaceChildren();
    googleId.renderButton(element, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      logo_alignment: "left",
      width: Math.min(Math.floor(element.getBoundingClientRect().width), 400),
    });
  }, [isOpen, scriptReady]);

  const openDialog = useCallback(() => {
    setError(null);
    setNotice(null);
    setIsOpen(true);
  }, []);

  async function completeEmailSignIn(submittedEmail: string, submittedPassword: string) {
    const result = await signIn("email-password", {
      email: submittedEmail,
      password: submittedPassword,
      redirect: false,
      callbackUrl: window.location.href,
    });
    if (result?.error) {
      throw new Error("Email or password is incorrect, or the email is not confirmed.");
    }

    if (!result?.error) {
      window.location.href = "/";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setIsSubmitting(true);

    const submittedEmail = email.trim().toLowerCase();
    try {
      if (mode === "sign-up") {
        const { data, error: signupError } =
          await createSupabaseClient().auth.signUp({
            email: submittedEmail,
            password,
            options: {
              data: { full_name: name.trim() },
            },
          });
        if (signupError) throw new Error(signupError.message);
        if (!data.user) throw new Error("Supabase did not create an account.");

        if (!data.session) {
          setMode("sign-in");
          setPassword("");
          setNotice("Account created. Confirm your email, then sign in.");
          setIsSubmitting(false);
          return;
        }
      }

      await completeEmailSignIn(submittedEmail, password);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Authentication failed. Please try again.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <AuthDialogContext.Provider value={openDialog}>
      {clientId && (
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
          onReady={() => {
            setScriptFailed(false);
            setScriptReady(true);
          }}
          onError={() => setScriptFailed(true)}
        />
      )}
      {children}
      {isOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/55 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) {
              setIsOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-dialog-title"
            className="my-auto max-h-[calc(100dvh-3rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 text-slate-900 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="auth-dialog-title" className="text-xl font-semibold">
                  {mode === "sign-in" ? "Sign in" : "Create your account"}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Sign in securely with Google or your email.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close sign-in dialog"
                disabled={isSubmitting}
                onClick={() => setIsOpen(false)}
                className="rounded-full px-2 py-1 text-xl leading-none text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                ×
              </button>
            </div>

            {clientId && (
              <>
                <div
                  ref={googleButtonRef}
                  className="mt-6 flex min-h-10 w-full justify-center"
                >
                  {!scriptReady && !scriptFailed && (
                    <p className="text-sm text-slate-500">
                      Loading Google sign-in...
                    </p>
                  )}
                  {scriptFailed && (
                    <p className="text-sm text-slate-500">
                      Google sign-in could not load. Use email instead.
                    </p>
                  )}
                </div>
                <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
                  <span className="h-px flex-1 bg-slate-200" />
                  OR
                  <span className="h-px flex-1 bg-slate-200" />
                </div>
              </>
            )}

            <form onSubmit={(event) => void handleSubmit(event)}>
              {mode === "sign-up" && (
                <label className="mb-4 block text-sm font-medium">
                  Name
                  <input
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-slate-500"
                  />
                </label>
              )}
              <label className="mb-4 block text-sm font-medium">
                Email
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-slate-500"
                />
              </label>
              <label className="block text-sm font-medium">
                Password
                <input
                  type="password"
                  autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-slate-500"
                />
              </label>

              {notice && (
                <p role="status" className="mt-4 text-sm text-emerald-700">
                  {notice}
                </p>
              )}
              {error && (
                <p role="alert" className="mt-4 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-5 w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? "Please wait..."
                  : mode === "sign-in"
                    ? "Sign in with email"
                    : "Create account"}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
              {mode === "sign-in" ? "New here?" : "Already have an account?"}{" "}
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setMode(mode === "sign-in" ? "sign-up" : "sign-in");
                  setError(null);
                  setNotice(null);
                }}
                className="font-semibold text-slate-900 underline underline-offset-2"
              >
                {mode === "sign-in" ? "Create an account" : "Sign in"}
              </button>
            </p>
          </section>
        </div>
      )}
    </AuthDialogContext.Provider>
  );
}
