import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { requirePermission } from "../../common/rbac/require-permission.js";
import { Permission } from "../../common/rbac/permissions.js";
import { FACEBOOK_ROUTES } from "./facebook.constants.js";
import {
  connectPages,
  disconnectPage,
  getConnectSessionPages,
  getConnectUrl,
  handleConnectCallback,
  listPages,
} from "./facebook.controller.js";

const router = Router();

router.get(
  FACEBOOK_ROUTES.CONNECT_URL,
  authenticate,
  requirePermission(Permission.MANAGE_FACEBOOK_PAGES),
  getConnectUrl,
);

// Browser redirect target from Facebook's OAuth dialog — authenticated via
// the state parameter stored in Redis, not cookies.
router.get(FACEBOOK_ROUTES.CONNECT_CALLBACK, handleConnectCallback);

router.get(
  FACEBOOK_ROUTES.CONNECT_SESSION,
  authenticate,
  requirePermission(Permission.MANAGE_FACEBOOK_PAGES),
  getConnectSessionPages,
);

router.post(
  FACEBOOK_ROUTES.PAGES,
  authenticate,
  requirePermission(Permission.MANAGE_FACEBOOK_PAGES),
  connectPages,
);

router.get(
  FACEBOOK_ROUTES.PAGES,
  authenticate,
  requirePermission(Permission.VIEW_FACEBOOK_PAGES),
  listPages,
);

router.delete(
  FACEBOOK_ROUTES.PAGE_BY_ID,
  authenticate,
  requirePermission(Permission.MANAGE_FACEBOOK_PAGES),
  disconnectPage,
);

export { router as facebookRoutes };
