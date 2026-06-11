import { Suspense } from "react";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { ResetPasswordToken } from "./reset-password-token";

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <ResetPasswordForm token={null} />
      }
    >
      <ResetPasswordToken />
    </Suspense>
  );
}
