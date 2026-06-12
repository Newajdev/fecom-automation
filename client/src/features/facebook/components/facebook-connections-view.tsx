"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { routes } from "@/constants/routes";
import { useAuthUser } from "@/features/auth/hooks/use-auth";
import { hasPermission } from "@/features/auth/rbac/access-map";
import { Permission } from "@/features/auth/rbac/permissions";
import { useStartFacebookConnect } from "../hooks/use-facebook";
import { FACEBOOK_CONNECT_ERROR_MESSAGES } from "../types/facebook.types";
import { ConnectPagesPanel } from "./connect-pages-panel";
import { FacebookIcon } from "./facebook-icon";
import { FacebookPageList } from "./facebook-page-list";

export function FacebookConnectionsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: user } = useAuthUser();
  const startConnect = useStartFacebookConnect();

  const sessionId = searchParams.get("fb_session");
  const errorCode = searchParams.get("fb_error");

  const canManage = user
    ? hasPermission(user.role, Permission.MANAGE_FACEBOOK_PAGES)
    : false;

  useEffect(() => {
    if (!errorCode) {
      return;
    }

    toast.error(
      FACEBOOK_CONNECT_ERROR_MESSAGES[errorCode] ??
        "Something went wrong while connecting to Facebook. Please try again.",
    );
    router.replace(routes.facebook);
  }, [errorCode, router]);

  const clearSession = () => {
    router.replace(routes.facebook);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Facebook</h2>
          <p className="text-muted-foreground">
            Connect pages, manage webhooks, and monitor connection status.
          </p>
        </div>

        {canManage ? (
          <Button
            disabled={startConnect.isPending}
            onClick={() => startConnect.mutate()}
          >
            {startConnect.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <FacebookIcon />
            )}
            Connect a page
          </Button>
        ) : null}
      </div>

      {sessionId && canManage ? (
        <ConnectPagesPanel sessionId={sessionId} onDone={clearSession} />
      ) : null}

      <section className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">
          Connected pages
        </h3>
        <FacebookPageList canManage={canManage} />
      </section>
    </div>
  );
}
