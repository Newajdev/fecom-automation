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
import { getAuthErrorMessage, useResendVerification } from "../hooks/use-auth";
import {
  resendVerificationSchema,
  type ResendVerificationInput,
} from "../schemas/auth.schemas";

type ResendVerificationFormProps = {
  email?: string;
};

export function ResendVerificationForm({ email }: ResendVerificationFormProps) {
  const resendVerification = useResendVerification();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ResendVerificationInput>({
    resolver: zodResolver(resendVerificationSchema),
    defaultValues: { email: email ?? "" },
  });

  useEffect(() => {
    if (email) {
      setValue("email", email);
    }
  }, [email, setValue]);

  return (
    <AuthCard
      title="Verify your email"
      description="We sent a verification link to your inbox. Didn't receive it?"
      footer={
        <Link href={routes.login} className="text-foreground underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      }
    >
      {resendVerification.isSuccess ? (
        <div className="space-y-4 rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
          <p>{resendVerification.data.message}</p>
          <p>Check your inbox and spam folder for the verification email.</p>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={handleSubmit((values) => resendVerification.mutate(values))}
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

          {resendVerification.isError ? (
            <p className="text-sm text-destructive" role="alert">
              {getAuthErrorMessage(resendVerification.error)}
            </p>
          ) : null}

          <Button
            type="submit"
            className="w-full"
            disabled={resendVerification.isPending}
          >
            {resendVerification.isPending ? (
              <Loader2 className="animate-spin" />
            ) : null}
            Resend verification email
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
