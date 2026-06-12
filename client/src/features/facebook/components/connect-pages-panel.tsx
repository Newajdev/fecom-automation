"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  useConnectFacebookPages,
  useConnectSessionPages,
} from "../hooks/use-facebook";

type ConnectPagesPanelProps = {
  sessionId: string;
  onDone: () => void;
};

/**
 * Shown after the user returns from the Facebook OAuth dialog. Lists the
 * pages found on their account and lets them pick which ones to connect.
 */
export function ConnectPagesPanel({
  sessionId,
  onDone,
}: ConnectPagesPanelProps) {
  const { data: pages, isPending, isError } = useConnectSessionPages(sessionId);
  const connect = useConnectFacebookPages({ onSuccess: onDone });
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (pageId: string) => {
    setSelected((current) =>
      current.includes(pageId)
        ? current.filter((id) => id !== pageId)
        : [...current, pageId],
    );
  };

  return (
    <section className="rounded-xl border bg-card p-6">
      <h3 className="font-semibold">Choose pages to connect</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        These are the Facebook pages you manage. Select the ones the AI agent
        should handle.
      </p>

      <div className="mt-4">
        {isPending ? (
          <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Fetching your pages from Facebook…
          </div>
        ) : isError ? (
          <p className="py-4 text-sm text-destructive">
            This connection session has expired. Please start the connection
            again.
          </p>
        ) : (
          <ul className="space-y-2">
            {pages.map((page) => {
              const inputId = `fb-page-${page.facebookPageId}`;

              return (
                <li
                  key={page.facebookPageId}
                  className="flex items-center gap-3 rounded-lg border p-3"
                >
                  <input
                    id={inputId}
                    type="checkbox"
                    className="size-4 accent-primary"
                    disabled={page.alreadyConnected}
                    checked={
                      page.alreadyConnected ||
                      selected.includes(page.facebookPageId)
                    }
                    onChange={() => toggle(page.facebookPageId)}
                  />
                  <Label
                    htmlFor={inputId}
                    className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2"
                  >
                    <span className="truncate">
                      {page.pageName}
                      {page.category ? (
                        <span className="ml-2 text-xs text-muted-foreground">
                          {page.category}
                        </span>
                      ) : null}
                    </span>
                    {page.alreadyConnected ? (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        Already connected
                      </span>
                    ) : null}
                  </Label>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mt-5 flex items-center justify-end gap-2">
        <Button variant="ghost" onClick={onDone} disabled={connect.isPending}>
          Cancel
        </Button>
        <Button
          disabled={selected.length === 0 || connect.isPending || isPending}
          onClick={() => connect.mutate({ sessionId, pageIds: selected })}
        >
          {connect.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : null}
          Connect {selected.length > 0 ? `${selected.length} ` : ""}
          {selected.length === 1 ? "page" : "pages"}
        </Button>
      </div>
    </section>
  );
}
