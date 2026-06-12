import { prisma } from "../../infrastructure/database/client.js";
import type { ProductStatus } from "../../generated/prisma/client.js";

const productInclude = {
  variants: true,
  images: true,
  page: { select: { pageName: true, organizationId: true } },
} as const;

interface VariantInput {
  variantName: string;
  variantValue: string;
  stock: number;
}

export const productsRepository = {
  listByOrganization(
    organizationId: string,
    filters: { pageId?: string; status?: ProductStatus; search?: string } = {},
  ) {
    return prisma.product.findMany({
      where: {
        page: { organizationId },
        ...(filters.pageId ? { pageId: filters.pageId } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.search
          ? { name: { contains: filters.search, mode: "insensitive" } }
          : {}),
      },
      include: productInclude,
      orderBy: { createdAt: "desc" },
    });
  },

  findById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      include: productInclude,
    });
  },

  findPageInOrganization(pageId: string, organizationId: string) {
    return prisma.facebookPage.findFirst({
      where: { id: pageId, organizationId },
      select: { id: true },
    });
  },

  create(input: {
    pageId: string;
    name: string;
    description: string | null;
    price: number;
    stock: number;
    status: ProductStatus;
    variants: VariantInput[];
    images: string[];
  }) {
    return prisma.product.create({
      data: {
        pageId: input.pageId,
        name: input.name,
        description: input.description,
        price: input.price,
        stock: input.stock,
        status: input.status,
        variants: { create: input.variants },
        images: { create: input.images.map((imageUrl) => ({ imageUrl })) },
      },
      include: productInclude,
    });
  },

  /** Updates scalar fields and, when provided, replaces variants/images. */
  update(
    id: string,
    input: {
      name?: string;
      description?: string | null;
      price?: number;
      stock?: number;
      status?: ProductStatus;
      variants?: VariantInput[];
      images?: string[];
    },
  ) {
    const { variants, images, ...scalars } = input;

    return prisma.$transaction(async (tx) => {
      if (variants) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
      }
      if (images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
      }

      return tx.product.update({
        where: { id },
        data: {
          ...scalars,
          ...(variants ? { variants: { create: variants } } : {}),
          ...(images
            ? { images: { create: images.map((imageUrl) => ({ imageUrl })) } }
            : {}),
        },
        include: productInclude,
      });
    });
  },

  countOrderItems(productId: string) {
    return prisma.orderItem.count({ where: { productId } });
  },

  delete(id: string) {
    return prisma.$transaction([
      prisma.productVariant.deleteMany({ where: { productId: id } }),
      prisma.productImage.deleteMany({ where: { productId: id } }),
      prisma.product.delete({ where: { id } }),
    ]);
  },
};
