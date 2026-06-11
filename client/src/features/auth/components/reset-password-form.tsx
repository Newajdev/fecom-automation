"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { routes } from "@/constants/routes";
import { AuthCard } from "./auth-card";
import { FormField } from "./form-field";
import { getAuthErrorMessage, useResetPassword } from "../hooks/use-auth";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "../schemas/auth.schemas";

type ResetPasswordFormProps = {
  token: string | null;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const resetPassword = useResetPassword();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: token ?? "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (token) {
      setValue("token", token);
    }
  }, [token, setValue]);

  if (!token) {
    return (
      <AuthCard
        title="Invalid reset link"
        description="This password reset link is missing or expired."
        footer={
          <Link
            href={routes.forgotPassword}
            className="text-foreground underline-offset-4 hover:underline"
          >
            Request a new link
          </Link>
        }
      >
        <p className="text-sm text-muted-foreground">
          Open the reset link from your email or request a new one.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset password"
      description="Choose a new password for your account"
      footer={
        <Link href={routes.login} className="text-foreground underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      }
    >
      {resetPassword.isSuccess ? (
        <div className="space-y-4 rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
          <p>{resetPassword.data.message}</p>
          <Button className="w-full" render={<Link href={routes.login} />}>
            Continue to sign in
          </Button>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={handleSubmit((values) => resetPassword.mutate(values))}
          noValidate
        >
          <input type="hidden" {...register("token")} />

          <FormField
            label="New password"
            htmlFor="newPassword"
            error={errors.newPassword?.message}
          >
            <Input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              aria-invalid={Boolean(errors.newPassword)}
              {...register("newPassword")}
            />
          </FormField>

          <FormField
            label="Confirm password"
            htmlFor="confirmPassword"
            error={errors.confirmPassword?.message}
          >
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword")}
            />
          </FormField>

          {resetPassword.isError ? (
            <p className="text-sm text-destructive" role="alert">
              {getAuthErrorMessage(resetPassword.error)}
            </p>
          ) : null}

          <Button
            type="submit"
            className="w-full"
            disabled={resetPassword.isPending}
          >
            {resetPassword.isPending ? (
              <Loader2 className="animate-spin" />
            ) : null}
            Update password
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
