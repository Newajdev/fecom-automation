import type { Response } from "express";

export function applyAuthHeaders(res: Response, headers: Headers): string | null {
  let refreshToken: string | null = null;

  headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase();

    if (lowerKey === "set-cookie") {
      res.append("Set-Cookie", value);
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
