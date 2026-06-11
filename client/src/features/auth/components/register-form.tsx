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
import { getAuthErrorMessage, useRegister } from "../hooks/use-auth";
import { registerSchema, type RegisterInput } from "../schemas/auth.schemas";

export function RegisterForm() {
  const registerMutation = useRegister();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      organizationName: "",
      phone: "",
    },
  });

  const organizationName = watch("organizationName");

  return (
    <AuthCard
      title="Create your account"
      description="Start automating your Facebook commerce business"
      footer={
        <>
          Already have an account?{" "}
          <Link href={routes.login} className="text-foreground underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={handleSubmit((values) => registerMutation.mutate(values))}
        noValidate
      >
        <FormField label="Full name" htmlFor="name" error={errors.name?.message}>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Jane Seller"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
        </FormField>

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
          label="Organization name"
          htmlFor="organizationName"
          error={errors.organizationName?.message}
        >
          <Input
            id="organizationName"
            placeholder="My F-Commerce Shop"
            aria-invalid={Boolean(errors.organizationName)}
            {...register("organizationName")}
          />
        </FormField>

        <FormField label="Phone (optional)" htmlFor="phone" error={errors.phone?.message}>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+880 1XXX XXXXXX"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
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
            autoComplete="new-password"
            placeholder="At least 8 characters"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
        </FormField>

        {registerMutation.isError ? (
          <p className="text-sm text-destructive" role="alert">
            {getAuthErrorMessage(registerMutation.error)}
          </p>
        ) : null}

        <Button
          type="submit"
          className="w-full"
          disabled={registerMutation.isPending}
        >
          {registerMutation.isPending ? <Loader2 className="animate-spin" /> : null}
          Create account
        </Button>
      </form>

      <AuthDivider />
      <div className="space-y-3">
        <GoogleSignInButton organizationName={organizationName || undefined} />
        <FacebookSignInButton organizationName={organizationName || undefined} />
      </div>
    </AuthCard>
  );
}
