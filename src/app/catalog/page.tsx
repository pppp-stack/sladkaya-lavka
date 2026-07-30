import { getProducts } from "@/actions/catalog";
import { CatalogClient } from "./catalog-client";
import { productToCard } from "@/lib/product-card";
import type { Metadata } from "next";
import type { ProductSort } from "@/actions/catalog";

export const metadata: Metadata = {
  title: "Каталог",
  description:
    "Каталог сладких наборов Сладкой лавки — ностальгия 90-х, корпоративные и детские боксы.",
};

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  corporate?: string;
  kids?: string;
  tags?: string;
  sort?: string;
  min?: string;
  max?: string;
}>;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const tags = params.tags
    ? params.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : undefined;

  const sort = (params.sort as ProductSort) || "popularity";

  const products = await getProducts({
    search: params.q,
    isCorporate: params.corporate === "1" ? true : undefined,
    isKids: params.kids === "1" ? true : undefined,
    tags,
    minPrice: params.min ? Number(params.min) : undefined,
    maxPrice: params.max ? Number(params.max) : undefined,
    sort,
  });

  return (
    <CatalogClient
      initialProducts={products.map(productToCard)}
      initialFilters={{
        q: params.q ?? "",
        corporate: params.corporate === "1",
        kids: params.kids === "1",
        tags: tags ?? [],
        sort,
        min: params.min ? Number(params.min) : 0,
        max: params.max ? Number(params.max) : 5000,
      }}
    />
  );
}
