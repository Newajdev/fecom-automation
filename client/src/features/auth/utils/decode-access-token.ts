import type { Role } from "../rbac/roles";

type AccessTokenPayload = {
  role?: string;
};

export function getRoleFromAccessToken(token: string): Role | null {
  try {
    const [, payloadSegment] = token.split(".");
    if (!payloadSegment) {
      return null;
    }

    const json = Buffer.from(payloadSegment, "base64url").toString("utf8");
    const payload = JSON.parse(json) as AccessTokenPayload;

    return typeof payload.role === "string" ? (payload.role as Role) : null;
  } catch {
    return null;
  }
}
