import type { NextFunction, Request, Response } from "express";
import { ForbiddenError, UnauthorizedError } from "../errors/app-error.js";
import { hasPermission } from "./access-map.js";
import type { Permission } from "./permissions.js";
import type { Role } from "./roles.js";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        organizationId: string;
        role: Role;
        email: string;
      };
    }
  }
}

export function requirePermission(...permissions: Permission[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }

    const allowed = permissions.every((permission) =>
      hasPermission(req.user!.role, permission),
    );

    if (!allowed) {
      next(new ForbiddenError());
      return;
    }

    next();
  };
}
