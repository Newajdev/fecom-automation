"use client";

import { useSearchParams } from "next/navigation";
import { VerifyEmailView } from "@/features/auth/components/verify-email-view";

export function VerifyEmailToken() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  return <VerifyEmailView token={token} />;
}
