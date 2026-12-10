"use client";

import { SessionProvider } from "next-auth/react";
import AuthProvider from "@/components/AuthProvider";

export function Providers({
  children,
  googleClientId,
}: {
  children: React.ReactNode;
  googleClientId: string;
}) {
  return (
    <SessionProvider>
      <AuthProvider clientId={googleClientId}>
        {children}
      </AuthProvider>
    </SessionProvider>
  );
}
