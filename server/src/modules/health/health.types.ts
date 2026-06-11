import type { HEALTH_STATUS } from "./health.constants.js";

export interface HealthServices {
  database: boolean;
  redis: boolean;
}

export interface HealthData {
  status: (typeof HEALTH_STATUS)[keyof typeof HEALTH_STATUS];
  timestamp: string;
  services: HealthServices;
}

export interface HealthResponse {
  success: boolean;
  data: HealthData;
}
