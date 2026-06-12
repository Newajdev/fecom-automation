import { apiClient } from "@/lib/api-client";
import type {
  ConnectPagesInput,
  FacebookCandidatePage,
  FacebookConnectUrlResponse,
  FacebookPage,
} from "../types/facebook.types";

const FACEBOOK_BASE = "/facebook";

export const facebookService = {
  getConnectUrl: () =>
    apiClient<FacebookConnectUrlResponse>(`${FACEBOOK_BASE}/connect/url`),

  getConnectSessionPages: (sessionId: string) =>
    apiClient<FacebookCandidatePage[]>(
      `${FACEBOOK_BASE}/connect/sessions/${sessionId}`,
    ),

  connectPages: (input: ConnectPagesInput) =>
    apiClient<FacebookPage[]>(`${FACEBOOK_BASE}/pages`, {
      method: "POST",
      data: input,
    }),

  listPages: () => apiClient<FacebookPage[]>(`${FACEBOOK_BASE}/pages`),

  disconnectPage: (id: string) =>
    apiClient<{ message: string }>(`${FACEBOOK_BASE}/pages/${id}`, {
      method: "DELETE",
    }),
};
