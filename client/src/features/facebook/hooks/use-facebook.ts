"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/lib/api-client";
import { facebookService } from "../services/facebook.service";
import type { ConnectPagesInput } from "../types/facebook.types";

export const FACEBOOK_PAGES_QUERY_KEY = ["facebook", "pages"] as const;

const connectSessionKey = (sessionId: string) =>
  ["facebook", "connect-session", sessionId] as const;

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

/** Connected pages for the current organization. */
export function useFacebookPages() {
  return useQuery({
    queryKey: FACEBOOK_PAGES_QUERY_KEY,
    queryFn: facebookService.listPages,
  });
}

/** Starts the OAuth flow by redirecting the browser to Facebook. */
export function useStartFacebookConnect() {
  return useMutation({
    mutationFn: facebookService.getConnectUrl,
    onSuccess: ({ url }) => {
      window.location.assign(url);
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "We couldn't start the Facebook connection. Please try again.",
        ),
      );
    },
  });
}

/** Pages discovered during OAuth, pending user selection. */
export function useConnectSessionPages(sessionId: string | null) {
  return useQuery({
    queryKey: connectSessionKey(sessionId ?? ""),
    queryFn: () => facebookService.getConnectSessionPages(sessionId!),
    enabled: Boolean(sessionId),
    retry: false,
  });
}

export function useConnectFacebookPages(options?: {
  onSuccess?: () => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ConnectPagesInput) =>
      facebookService.connectPages(input),
    onSuccess: (pages) => {
      queryClient.invalidateQueries({ queryKey: FACEBOOK_PAGES_QUERY_KEY });
      toast.success(
        pages.length === 1
          ? `Connected ${pages[0].pageName}`
          : `Connected ${pages.length} pages`,
      );
      options?.onSuccess?.();
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "We couldn't connect the selected pages. Please try again.",
        ),
      );
    },
  });
}

export function useDisconnectFacebookPage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => facebookService.disconnectPage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FACEBOOK_PAGES_QUERY_KEY });
      toast.success("Facebook page disconnected");
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "We couldn't disconnect this page. Please try again.",
        ),
      );
    },
  });
}
