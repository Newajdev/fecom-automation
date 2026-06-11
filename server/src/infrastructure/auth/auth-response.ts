import type { Response } from "express";

export function applyAuthHeaders(res: Response, headers: Headers): string | null {
  let refreshToken: string | null = null;

  if (typeof headers.getSetCookie === "function") {
    for (const cookie of headers.getSetCookie()) {
      res.append("Set-Cookie", cookie);
    }
  }

  headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase();

    if (lowerKey === "set-cookie") {
      if (typeof headers.getSetCookie !== "function") {
        res.append("Set-Cookie", value);
      }
      return;
    }

    if (lowerKey === "set-auth-token") {
      refreshToken = value;
      res.setHeader("set-auth-token", value);
    }
  });

  return refreshToken;
}

export async function readAuthResponse<T>(
  response: globalThis.Response,
): Promise<T> {
  const text = await response.text();
  if (!text) {
    return {} as T;
  }

  return JSON.parse(text) as T;
}
