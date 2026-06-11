import { Suspense } from "react";
import { VerifyEmailView } from "@/features/auth/components/verify-email-view";
import { VerifyEmailToken } from "./verify-email-token";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<VerifyEmailView token={null} />}>
      <VerifyEmailToken />
    </Suspense>
  );
}
