import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { AuthCallbackHandler } from "@/features/auth/components/auth-callback-handler";

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-12">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <AuthCallbackHandler />
    </Suspense>
  );
}
