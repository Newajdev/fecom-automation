"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { routes } from "@/constants/routes";
import { AuthCard } from "./auth-card";
import {
  AUTH_ERROR_OVERRIDES,
  getAuthErrorMessage,
  useVerifyEmail,
} from "../hooks/use-auth";

type VerifyEmailViewProps = {
  token: string | null;
};

export function VerifyEmailView({ token }: VerifyEmailViewProps) {
  const verifyEmail = useVerifyEmail();

  useEffect(() => {
    if (!token) {
      return;
    }

    verifyEmail.mutate(token);
  }, [token]);

  if (!token) {
    return (
      <AuthCard
        title="Invalid verification link"
        description="This email verification link is missing or expired."
        footer={
          <Link
            href={routes.verifyEmailSent}
            className="text-foreground underline-offset-4 hover:underline"
          >
            Resend verification email
          </Link>
        }
      >
        <p className="text-sm text-muted-foreground">
          Open the verification link from your email or request a new one.
        </p>
      </AuthCard>
    );
  }

  if (verifyEmail.isPending) {
    return (
      <AuthCard
        title="Verifying your email"
        description="Please wait while we confirm your email address"
      >
        <div className="flex justify-center py-6">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      </AuthCard>
    );
  }

  if (verifyEmail.isError) {
    return (
      <AuthCard
        title="Verification failed"
        description="We could not verify your email address"
        footer={
          <Link
            href={routes.verifyEmailSent}
            className="text-foreground underline-offset-4 hover:underline"
          >
            Resend verification email
          </Link>
        }
      >
        <p className="text-sm text-destructive" role="alert">
          {getAuthErrorMessage(verifyEmail.error, AUTH_ERROR_OVERRIDES.verifyEmail)}
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Email verified"
      description="Your email address has been confirmed"
    >
      <div className="space-y-4 rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        <p>{verifyEmail.data?.message}</p>
        <Button className="w-full" render={<Link href={routes.login} />}>
          Continue to sign in
        </Button>
      </div>
    </AuthCard>
  );
}
