import type { UserRole } from "../types/auth.types";

export function formatUserRole(role: UserRole): string {
  return role
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
