import { HEALTH_STATUS } from "./health.constants.js";
import { healthRepository } from "./health.repository.js";
import type { HealthData } from "./health.types.js";

export const healthService = {
  async getHealth(): Promise<HealthData> {
    const services = await healthRepository.checkServices();
    const healthy = services.database && services.redis;

    return {
      status: healthy ? HEALTH_STATUS.OK : HEALTH_STATUS.DEGRADED,
      timestamp: new Date().toISOString(),
      services,
    };
  },
};
