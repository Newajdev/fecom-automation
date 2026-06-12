"use client";

import { Loader2, Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  useDisconnectFacebookPage,
  useFacebookPages,
} from "../hooks/use-facebook";
import { FacebookIcon } from "./facebook-icon";
import type {
  FacebookPage,
  PageAnalysisStatus,
} from "../types/facebook.types";

const STATUS_STYLES: Record<PageAnalysisStatus, { label: string; className: string }> = {
  PENDING: {
    label: "Analysis pending",
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  PROCESSING: {
    label: "Analyzing",
    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  COMPLETED: {
    label: "Ready",
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  FAILED: {
    label: "Analysis failed",
    className: "bg-destructive/10 text-destructive",
  },
};

function StatusBadge({ status }: { status: PageAnalysisStatus }) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        style.className,
      )}
    >
      {style.label}
    </span>
  );
}

function PageRow({
  page,
  canManage,
}: {
  page: FacebookPage;
  canManage: boolean;
}) {
  const disconnect = useDisconnectFacebookPage();

  return (
    <li className="flex items-center justify-between gap-4 rounded-lg border bg-card p-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1877F2]/10">
          <FacebookIcon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-medium">{page.pageName}</p>
          <p className="text-xs text-muted-foreground">
            {page.connectedAt
              ? `Connected ${new Date(page.connectedAt).toLocaleDateString()}`
              : "Connection pending"}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <StatusBadge status={page.analysisStatus} />
        {canManage ? (
          <Button
            variant="destructive"
            size="sm"
            disabled={disconnect.isPending}
            onClick={() => disconnect.mutate(page.id)}
          >
            {disconnect.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Unplug className="size-3.5" />
            )}
            Disconnect
          </Button>
        ) : null}
      </div>
    </li>
  );
}

export function FacebookPageList({ canManage }: { canManage: boolean }) {
  const { data: pages, isPending, isError } = useFacebookPages();

  if (isPending) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading connected pages…
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
        We couldn&apos;t load your connected pages. Please refresh and try
        again.
      </div>
    );
  }

  if (pages.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="font-medium">No pages connected yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {canManage
            ? "Connect a Facebook page to let the AI agent handle its messages."
            : "Ask an owner or manager to connect a Facebook page."}
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {pages.map((page) => (
        <PageRow key={page.id} page={page} canManage={canManage} />
      ))}
    </ul>
  );
}
