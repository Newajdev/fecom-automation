"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { routes } from "@/constants/routes";
import { AuthCard } from "./auth-card";
import {
  AUTH_ERROR_OVERRIDES,
  getAuthErrorMessage,
  useCompleteSocialLogin,
} from "../hooks/use-auth";

/**
 * OAuth providers report failures via raw error codes in the callback URL
 * (e.g. "access_denied"). Translate them into messages users can act on.
 */
function getCallbackErrorMessage(
  errorCode: string | null,
  errorDescription: string | null,
): string | null {
  if (!errorCode && !errorDescription) {
    return null;
  }

  switch (errorCode) {
    case "access_denied":
      return "Sign-in was cancelled. Please try again when you're ready.";
    case "temporarily_unavailable":
      return "The sign-in provider is temporarily unavailable. Please try again in a moment.";
    case "server_error":
      return "The sign-in provider ran into a problem. Please try again.";
    default:
      return (
        errorDescription ??
        "We couldn't complete the sign-in. Please try again."
      );
  }
}

export function AuthCallbackHandler() {
  const searchParams = useSearchParams();
  const completeSocialLogin = useCompleteSocialLogin();
  const hasStarted = useRef(false);
  const hasShownErrorToast = useRef(false);
  const [callbackError, setCallbackError] = useState<string | null>(null);

  useEffect(() => {
    const error = getCallbackErrorMessage(
      searchParams.get("error"),
      searchParams.get("error_description"),
    );

    if (error) {
      setCallbackError(error);
      if (!hasShownErrorToast.current) {
        hasShownErrorToast.current = true;
        toast.error(error);
      }
      return;
    }

    if (hasStarted.current) {
      return;
    }

    hasStarted.current = true;
    completeSocialLogin.mutate(undefined);
  }, [completeSocialLogin, searchParams]);

  if (callbackError) {
    return (
      <AuthCard
        title="Sign in failed"
        description="We could not complete social sign-in"
        footer={
          <Link href={routes.login} className="text-foreground underline-offset-4 hover:underline">
            Back to sign in
          </Link>
        }
      >
        <p className="text-sm text-destructive" role="alert">
          {callbackError}
        </p>
      </AuthCard>
    );
  }

  if (completeSocialLogin.isError) {
    return (
      <AuthCard
        title="Sign in failed"
        description="We could not complete social sign-in"
        footer={
          <Link href={routes.login} className="text-foreground underline-offset-4 hover:underline">
            Back to sign in
          </Link>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-destructive" role="alert">
            {getAuthErrorMessage(
              completeSocialLogin.error,
              AUTH_ERROR_OVERRIDES.socialLogin,
            )}
          </p>
          <Button
            className="w-full"
            onClick={() => completeSocialLogin.mutate(undefined)}
            disabled={completeSocialLogin.isPending}
          >
            Try again
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Completing sign in"
      description="Please wait while we finish connecting your account"
    >
      <div className="flex justify-center py-6">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    </AuthCard>
  );
}
