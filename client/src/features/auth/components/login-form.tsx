"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { routes } from "@/constants/routes";
import { AuthCard } from "./auth-card";
import { AuthDivider } from "./auth-divider";
import { FormField } from "./form-field";
import { FacebookSignInButton } from "./facebook-sign-in-button";
import { GoogleSignInButton } from "./google-sign-in-button";
import { getAuthErrorMessage, useLogin } from "../hooks/use-auth";
import { loginSchema, type LoginInput } from "../schemas/auth.schemas";

export function LoginForm() {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  return (
    <AuthCard
      title="Sign in"
      description="Access your commerce automation dashboard"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href={routes.register} className="text-foreground underline-offset-4 hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={handleSubmit((values) => login.mutate(values))}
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

        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
        >
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
        </FormField>

        <div className="flex items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              className="size-4 rounded border-input"
              {...register("rememberMe")}
            />
            Remember me
          </label>
          <Link
            href={routes.forgotPassword}
            className="text-sm text-foreground underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        {login.isError ? (
          <p className="text-sm text-destructive" role="alert">
            {getAuthErrorMessage(login.error)}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending ? <Loader2 className="animate-spin" /> : null}
          Sign in
        </Button>
      </form>

      <AuthDivider />
      <div className="space-y-3">
        <GoogleSignInButton />
        <FacebookSignInButton />
      </div>
    </AuthCard>
  );
}
