import type { Response } from "express";
import { env } from "../../config/env.js";
import { parseDurationToSeconds } from "../../common/utils/duration.js";
import type { AuthTokens } from "../../modules/auth/auth.types.js";

export const ACCESS_TOKEN_COOKIE = "fcommerce_access_token";
export const REFRESH_TOKEN_COOKIE = "fcommerce_refresh_token";

function isProduction(): boolean {
  return env.NODE_ENV === "production";
}

function serializeCookie(
  name: string,
  value: string,
  options: {
    maxAge?: number;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: "lax" | "strict" | "none";
    path?: string;
  } = {},
): string {
  const parts = [`${name}=${encodeURIComponent(value)}`];

  if (options.maxAge !== undefined) {
    parts.push(`Max-Age=${options.maxAge}`);
  }

  parts.push(`Path=${options.path ?? "/"}`);

  if (options.httpOnly ?? true) {
    parts.push("HttpOnly");
  }

  const sameSite = options.sameSite ?? "lax";
  parts.push(`SameSite=${sameSite.charAt(0).toUpperCase()}${sameSite.slice(1)}`);

  if (options.secure ?? isProduction()) {
    parts.push("Secure");
  }

  return parts.join("; ");
}

function serializeExpiredCookie(name: string): string {
  return serializeCookie(name, "", { maxAge: 0 });
}

export function parseAuthCookies(
  cookieHeader: string | undefined,
): {
  accessToken?: string;
  refreshToken?: string;
} {
  if (!cookieHeader) {
    return {};
  }

  const cookies = Object.fromEntries(
    cookieHeader.split(";").map((part) => {
      const separatorIndex = part.indexOf("=");
      if (separatorIndex === -1) {
        return [part.trim(), ""] as const;
      }

      const key = part.slice(0, separatorIndex).trim();
      const value = part.slice(separatorIndex + 1).trim();
      return [key, decodeURIComponent(value)] as const;
    }),
  );

  return {
    accessToken: cookies[ACCESS_TOKEN_COOKIE],
    refreshToken: cookies[REFRESH_TOKEN_COOKIE],
  };
}

export function setAuthTokenCookies(
  res: Response,
  tokens: AuthTokens,
  rememberMe = true,
): void {
  const accessMaxAge = parseDurationToSeconds(tokens.accessTokenExpiresIn);
  const refreshMaxAge = parseDurationToSeconds(tokens.refreshTokenExpiresIn);

  res.append(
    "Set-Cookie",
    serializeCookie(ACCESS_TOKEN_COOKIE, tokens.accessToken, {
      maxAge: accessMaxAge,
    }),
  );

  res.append(
    "Set-Cookie",
    serializeCookie(REFRESH_TOKEN_COOKIE, tokens.refreshToken, {
      ...(rememberMe ? { maxAge: refreshMaxAge } : {}),
    }),
  );
}

export function clearAuthTokenCookies(res: Response): void {
  res.append("Set-Cookie", serializeExpiredCookie(ACCESS_TOKEN_COOKIE));
  res.append("Set-Cookie", serializeExpiredCookie(REFRESH_TOKEN_COOKIE));
}
