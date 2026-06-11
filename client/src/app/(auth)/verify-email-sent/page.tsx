import { Suspense } from "react";
import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form";
import { VerifyEmailSentEmail } from "./verify-email-sent-email";

export default function VerifyEmailSentPage() {
  return (
    <Suspense fallback={<ResendVerificationForm />}>
      <VerifyEmailSentEmail />
    </Suspense>
  );
}
