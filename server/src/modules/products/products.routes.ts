import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { requirePermission } from "../../common/rbac/require-permission.js";
import { Permission } from "../../common/rbac/permissions.js";
import { PRODUCT_ROUTES } from "./products.constants.js";
import {
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  updateProduct,
  uploadProductImages,
} from "./products.controller.js";
import { parseProductImages } from "./products.middleware.js";

const router = Router();

// Registered before BY_ID so "/images" is not captured as a product id.
router.post(
  PRODUCT_ROUTES.IMAGES,
  authenticate,
  requirePermission(Permission.MANAGE_PRODUCTS),
  parseProductImages,
  uploadProductImages,
);

router.get(
  PRODUCT_ROUTES.ROOT,
  authenticate,
  requirePermission(Permission.VIEW_PRODUCTS),
  listProducts,
);

router.post(
  PRODUCT_ROUTES.ROOT,
  authenticate,
  requirePermission(Permission.MANAGE_PRODUCTS),
  createProduct,
);

router.get(
  PRODUCT_ROUTES.BY_ID,
  authenticate,
  requirePermission(Permission.VIEW_PRODUCTS),
  getProduct,
);

router.patch(
  PRODUCT_ROUTES.BY_ID,
  authenticate,
  requirePermission(Permission.MANAGE_PRODUCTS),
  updateProduct,
);

router.delete(
  PRODUCT_ROUTES.BY_ID,
  authenticate,
  requirePermission(Permission.MANAGE_PRODUCTS),
  deleteProduct,
);

export { router as productRoutes };
