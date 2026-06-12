import {
  ConflictError,
  NotFoundError,
} from "../../common/errors/app-error.js";
import { eventBus } from "../../events/event-bus.js";
import { EventType } from "../../events/event-types.js";
import type { ProductStatus } from "../../generated/prisma/client.js";
import { uploadImageBuffer } from "../../infrastructure/cloudinary/client.js";
import { PRODUCT_IMAGE_FOLDER } from "./products.constants.js";
import { productsRepository } from "./products.repository.js";
import type {
  ProductCreatedEventPayload,
  ProductDto,
} from "./products.types.js";
import type {
  CreateProductInput,
  ListProductsQuery,
  UpdateProductInput,
} from "./products.validation.js";

type ProductRecord = NonNullable<
  Awaited<ReturnType<typeof productsRepository.findById>>
>;

function toProductDto(product: ProductRecord): ProductDto {
  return {
    id: product.id,
    pageId: product.pageId,
    pageName: product.page.pageName,
    name: product.name,
    description: product.description,
    price: product.price.toString(),
    stock: product.stock,
    status: product.status,
    createdAt: product.createdAt.toISOString(),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      variantName: variant.variantName,
      variantValue: variant.variantValue,
      stock: variant.stock,
    })),
    images: product.images.map((image) => ({
      id: image.id,
      imageUrl: image.imageUrl,
    })),
  };
}

/**
 * Keeps status consistent with stock: out-of-stock products can't stay
 * ACTIVE, and restocked products move out of OUT_OF_STOCK. An explicit
 * INACTIVE status is always respected.
 */
function resolveStatus(stock: number, status: ProductStatus): ProductStatus {
  if (status === "INACTIVE") {
    return status;
  }
  return stock === 0 ? "OUT_OF_STOCK" : "ACTIVE";
}

async function getOwnedProduct(id: string, organizationId: string) {
  const product = await productsRepository.findById(id);

  if (!product || product.page.organizationId !== organizationId) {
    throw new NotFoundError("Product not found");
  }

  return product;
}

export const productsService = {
  async createProduct(
    input: CreateProductInput,
    organizationId: string,
  ): Promise<ProductDto> {
    const page = await productsRepository.findPageInOrganization(
      input.pageId,
      organizationId,
    );

    if (!page) {
      throw new NotFoundError("Facebook page not found");
    }

    const product = await productsRepository.create({
      pageId: input.pageId,
      name: input.name,
      description: input.description ?? null,
      price: input.price,
      stock: input.stock,
      status: resolveStatus(input.stock, input.status ?? "ACTIVE"),
      variants: input.variants ?? [],
      images: input.images ?? [],
    });

    await eventBus.publish<ProductCreatedEventPayload>(
      EventType.PRODUCT_CREATED,
      {
        productId: product.id,
        pageId: product.pageId,
        organizationId,
      },
    );

    return toProductDto(product);
  },

  async listProducts(
    organizationId: string,
    query: ListProductsQuery,
  ): Promise<ProductDto[]> {
    const products = await productsRepository.listByOrganization(
      organizationId,
      query,
    );
    return products.map(toProductDto);
  },

  async getProduct(id: string, organizationId: string): Promise<ProductDto> {
    const product = await getOwnedProduct(id, organizationId);
    return toProductDto(product);
  },

  async updateProduct(
    id: string,
    input: UpdateProductInput,
    organizationId: string,
  ): Promise<ProductDto> {
    const existing = await getOwnedProduct(id, organizationId);

    const nextStock = input.stock ?? existing.stock;
    const nextStatus = input.status ?? existing.status;

    const product = await productsRepository.update(id, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.description !== undefined
        ? { description: input.description ?? null }
        : {}),
      ...(input.price !== undefined ? { price: input.price } : {}),
      ...(input.stock !== undefined ? { stock: input.stock } : {}),
      status: resolveStatus(nextStock, nextStatus),
      ...(input.variants !== undefined ? { variants: input.variants } : {}),
      ...(input.images !== undefined ? { images: input.images } : {}),
    });

    return toProductDto(product);
  },

  async uploadImages(
    files: { buffer: Buffer }[],
    organizationId: string,
  ): Promise<{ urls: string[] }> {
    const folder = `${PRODUCT_IMAGE_FOLDER}/${organizationId}`;

    const urls = await Promise.all(
      files.map((file) => uploadImageBuffer(file.buffer, folder)),
    );

    return { urls };
  },

  async deleteProduct(id: string, organizationId: string): Promise<void> {
    await getOwnedProduct(id, organizationId);

    const orderItemCount = await productsRepository.countOrderItems(id);

    if (orderItemCount > 0) {
      throw new ConflictError(
        "This product has orders and cannot be deleted. Mark it as inactive instead.",
      );
    }

    await productsRepository.delete(id);
  },
};
