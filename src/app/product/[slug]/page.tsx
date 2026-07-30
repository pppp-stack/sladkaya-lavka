import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug, getSimilarProducts } from "@/actions/catalog";
import { ProductPageClient } from "./product-client";
import { productToCard } from "@/lib/product-card";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Товар не найден" };
  return {
    title: product.name,
    description: product.shortDescription,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const similar = await getSimilarProducts(product.id, 4);

  return (
    <ProductPageClient
      product={product}
      similar={similar.map(productToCard)}
    />
  );
}
