import { apiClient } from "@/lib/api-client";

type HealthStatus = {
  status: string;
  database: boolean;
  redis: boolean;
};

export const healthService = {
  getStatus: () => apiClient<HealthStatus>("/health"),
};
