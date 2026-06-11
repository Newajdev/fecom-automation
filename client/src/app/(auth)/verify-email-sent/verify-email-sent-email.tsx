"use client";

import { useSearchParams } from "next/navigation";
import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form";

export function VerifyEmailSentEmail() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? undefined;

  return <ResendVerificationForm email={email} />;
}
