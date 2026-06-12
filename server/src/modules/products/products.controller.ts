import type { Request, Response } from "express";
import { asyncHandler } from "../../common/middleware/async-handler.js";
import {
  UnauthorizedError,
  ValidationError,
} from "../../common/errors/app-error.js";
import { productsService } from "./products.service.js";
import {
  createProductSchema,
  listProductsQuerySchema,
  productIdParamsSchema,
  updateProductSchema,
} from "./products.validation.js";

function requireUser(req: Request) {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  return req.user;
}

export const createProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const user = requireUser(req);
    const input = createProductSchema.parse(req.body);
    const data = await productsService.createProduct(
      input,
      user.organizationId,
    );
    res.status(201).json({ success: true, data });
  },
);

export const listProducts = asyncHandler(
  async (req: Request, res: Response) => {
    const user = requireUser(req);
    const query = listProductsQuerySchema.parse(req.query);
    const data = await productsService.listProducts(
      user.organizationId,
      query,
    );
    res.status(200).json({ success: true, data });
  },
);

export const getProduct = asyncHandler(async (req: Request, res: Response) => {
  const user = requireUser(req);
  const { id } = productIdParamsSchema.parse(req.params);
  const data = await productsService.getProduct(id, user.organizationId);
  res.status(200).json({ success: true, data });
});

export const updateProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const user = requireUser(req);
    const { id } = productIdParamsSchema.parse(req.params);
    const input = updateProductSchema.parse(req.body);
    const data = await productsService.updateProduct(
      id,
      input,
      user.organizationId,
    );
    res.status(200).json({ success: true, data });
  },
);

export const uploadProductImages = asyncHandler(
  async (req: Request, res: Response) => {
    const user = requireUser(req);
    const files = Array.isArray(req.files) ? req.files : [];

    if (files.length === 0) {
      throw new ValidationError("Attach at least one image to upload");
    }

    const data = await productsService.uploadImages(
      files,
      user.organizationId,
    );
    res.status(201).json({ success: true, data });
  },
);

export const deleteProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const user = requireUser(req);
    const { id } = productIdParamsSchema.parse(req.params);
    await productsService.deleteProduct(id, user.organizationId);
    res.status(200).json({
      success: true,
      data: { message: "Product deleted" },
    });
  },
);
