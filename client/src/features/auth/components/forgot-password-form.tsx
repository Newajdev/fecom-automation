"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { routes } from "@/constants/routes";
import { AuthCard } from "./auth-card";
import { FormField } from "./form-field";
import { getAuthErrorMessage, useForgotPassword } from "../hooks/use-auth";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "../schemas/auth.schemas";

export function ForgotPasswordForm() {
  const forgotPassword = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  return (
    <AuthCard
      title="Forgot password"
      description="We'll email you a link to reset your password"
      footer={
        <Link href={routes.login} className="text-foreground underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      }
    >
      {forgotPassword.isSuccess ? (
        <div className="space-y-4 rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
          <p>{forgotPassword.data.message}</p>
          <p>Check your inbox and follow the link to choose a new password.</p>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={handleSubmit((values) => forgotPassword.mutate(values))}
          noValidate
        >
          <FormField label="Email" htmlFor="email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
          </FormField>

          {forgotPassword.isError ? (
            <p className="text-sm text-destructive" role="alert">
              {getAuthErrorMessage(forgotPassword.error)}
            </p>
          ) : null}

          <Button
            type="submit"
            className="w-full"
            disabled={forgotPassword.isPending}
          >
            {forgotPassword.isPending ? (
              <Loader2 className="animate-spin" />
            ) : null}
            Send reset link
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
