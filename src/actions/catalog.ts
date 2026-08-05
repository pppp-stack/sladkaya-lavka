"use server";

import { prisma } from "@/lib/prisma";
import type { Product, ProductFilters } from "@/types";
import type { Prisma } from "@prisma/client";

export type ProductSort = "popularity" | "price_asc" | "price_desc" | "new";

export type GetProductsOptions = ProductFilters & {
  sort?: ProductSort;
  take?: number;
  skip?: number;
};

const HOLIDAY_TAG_ALIASES: Record<string, string[]> = {
  "новый год": ["новый год", "новогодний", "новогодняя", "новогодние", "Новогодние подарки"],
  "новогодние подарки": ["Новогодние подарки", "новый год", "новогодний"],
  "23 февраля": ["23 февраля", "февраля"],
  "8 марта": ["8 марта", "марта"],
  выпускной: ["выпускной", "выпускные", "Выпускные"],
  выпускные: ["Выпускные", "выпускной", "выпускные"],
  школьникам: ["Школьникам", "школьникам", "школа"],
};

function expandTags(tags?: string[]): string[] | undefined {
  if (!tags?.length) return undefined;
  const expanded = new Set<string>();
  for (const tag of tags) {
    const key = tag.toLowerCase().trim();
    const aliases = HOLIDAY_TAG_ALIASES[key];
    if (aliases) {
      aliases.forEach((a) => expanded.add(a));
    }
    expanded.add(tag);
  }
  return Array.from(expanded);
}

function buildWhere(filters: ProductFilters = {}): Prisma.ProductWhereInput {
  const {
    tags,
    isCorporate,
    isKids,
    isPopular,
    isNew,
    minPrice,
    maxPrice,
    search,
  } = filters;

  const expandedTags = expandTags(tags);

  const where: Prisma.ProductWhereInput = {
    isHidden: false,
  };

  if (typeof isCorporate === "boolean") where.isCorporate = isCorporate;
  if (typeof isKids === "boolean") where.isKids = isKids;
  if (typeof isPopular === "boolean") where.isPopular = isPopular;
  if (typeof isNew === "boolean") where.isNew = isNew;

  if (minPrice != null || maxPrice != null) {
    where.price = {};
    if (minPrice != null) where.price.gte = minPrice;
    if (maxPrice != null) where.price.lte = maxPrice;
  }

  if (expandedTags?.length) {
    where.OR = expandedTags.map((tag) => ({
      tags: { has: tag },
    }));
  }

  if (search?.trim()) {
    const q = search.trim();
    const searchClause: Prisma.ProductWhereInput = {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { shortDescription: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { tags: { has: q } },
      ],
    };

    if (where.OR) {
      where.AND = [{ OR: where.OR }, searchClause];
      delete where.OR;
    } else {
      Object.assign(where, searchClause);
    }
  }

  return where;
}

function buildOrderBy(
  sort: ProductSort = "popularity",
): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price_asc":
      return [{ price: "asc" }];
    case "price_desc":
      return [{ price: "desc" }];
    case "new":
      return [{ isNew: "desc" }, { createdAt: "desc" }];
    case "popularity":
    default:
      return [{ isPopular: "desc" }, { createdAt: "desc" }];
  }
}

export async function getProducts(
  options: GetProductsOptions = {},
): Promise<Product[]> {
  const { sort = "popularity", take, skip, ...filters } = options;

  return prisma.product.findMany({
    where: buildWhere(filters),
    orderBy: buildOrderBy(sort),
    take,
    skip,
  });
}

export async function getProductBySlug(
  slug: string,
): Promise<Product | null> {
  return prisma.product.findFirst({
    where: { slug, isHidden: false },
  });
}

export async function getPopularProducts(limit = 8): Promise<Product[]> {
  return prisma.product.findMany({
    where: { isHidden: false, isPopular: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getSimilarProducts(
  productId: string,
  limit = 4,
): Promise<Product[]> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) return [];

  const similar = await prisma.product.findMany({
    where: {
      isHidden: false,
      id: { not: productId },
      OR: [
        product.tags.length
          ? { tags: { hasSome: product.tags } }
          : undefined,
        { isCorporate: product.isCorporate },
        { isKids: product.isKids },
      ].filter(Boolean) as Prisma.ProductWhereInput[],
    },
    take: limit,
    orderBy: [{ isPopular: "desc" }, { createdAt: "desc" }],
  });

  if (similar.length >= limit) return similar;

  const extra = await prisma.product.findMany({
    where: {
      isHidden: false,
      id: {
        notIn: [productId, ...similar.map((p) => p.id)],
      },
    },
    take: limit - similar.length,
    orderBy: { isPopular: "desc" },
  });

  return [...similar, ...extra];
}
