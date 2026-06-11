"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { routes } from "@/constants/routes";
import { AuthCard } from "./auth-card";
import {
  getAuthErrorMessage,
  useCompleteSocialLogin,
} from "../hooks/use-auth";

export function AuthCallbackHandler() {
  const completeSocialLogin = useCompleteSocialLogin();
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) {
      return;
    }

    hasStarted.current = true;
    completeSocialLogin.mutate(undefined);
  }, []);

  if (completeSocialLogin.isError) {
    return (
      <AuthCard
        title="Sign in failed"
        description="We could not complete Google sign-in"
        footer={
          <Link href={routes.login} className="text-foreground underline-offset-4 hover:underline">
            Back to sign in
          </Link>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-destructive" role="alert">
            {getAuthErrorMessage(completeSocialLogin.error)}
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
      description="Please wait while we finish connecting your Google account"
    >
      <div className="flex justify-center py-6">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    </AuthCard>
  );
}
