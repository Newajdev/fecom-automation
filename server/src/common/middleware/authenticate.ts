import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "../../generated/prisma/client.js";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { fromNodeHeaders } from "better-auth/node";
import { env } from "../../config/env.js";
import { UnauthorizedError } from "../errors/app-error.js";
import { auth } from "../../infrastructure/auth/better-auth.js";
import { authRepository } from "../../modules/auth/auth.repository.js";
import { AUTH_INTERNAL_PREFIX } from "../../modules/auth/auth.constants.js";
import { parseAuthCookies } from "../../infrastructure/auth/auth-cookies.js";

const jwksUrl = new URL(
  `${env.BETTER_AUTH_URL}${env.API_PREFIX}${AUTH_INTERNAL_PREFIX}/jwks`,
);
const JWKS = createRemoteJWKSet(jwksUrl);

async function authenticateWithSession(req: Request): Promise<boolean> {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session?.user) {
    return false;
  }

  const businessUser = await authRepository.findBusinessUserByAuthUserId(
    session.user.id,
  );

  if (!businessUser) {
    return false;
  }

  req.user = {
    id: businessUser.id,
    organizationId: businessUser.organizationId,
    role: businessUser.role,
    email: businessUser.email,
  };

  return true;
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const cookies = parseAuthCookies(req.headers.cookie);
  const authorization =
    req.headers.authorization ??
    (cookies.accessToken ? `Bearer ${cookies.accessToken}` : undefined);

  if (authorization?.startsWith("Bearer ")) {
    const token = authorization.slice("Bearer ".length).trim();

    try {
      const { payload } = await jwtVerify(token, JWKS, {
        issuer: env.BETTER_AUTH_URL,
        audience: env.BETTER_AUTH_URL,
      });

      if (
        typeof payload.userId === "string" &&
        typeof payload.organizationId === "string" &&
        typeof payload.role === "string" &&
        typeof payload.email === "string"
      ) {
        req.user = {
          id: payload.userId,
          organizationId: payload.organizationId,
          role: payload.role as UserRole,
          email: payload.email,
        };
        next();
        return;
      }
    } catch {
      const sessionAuthenticated = await authenticateWithSession(req);
      if (sessionAuthenticated) {
        next();
        return;
      }
    }
  } else {
    const sessionAuthenticated = await authenticateWithSession(req);
    if (sessionAuthenticated) {
      next();
      return;
    }
  }

  next(new UnauthorizedError());
}
