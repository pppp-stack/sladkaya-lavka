import type { Product } from "@/types";
import type { ProductCardData } from "@/components/products/product-card";

export function productToCard(product: Product): ProductCardData {
  let badge: string | null = null;
  if (product.isNew) badge = "Новинка";
  else if (product.isPopular) badge = "Хит";
  else if (product.isCorporate) badge = "B2B";

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    image: product.images[0] || "/images/placeholder.svg",
    category: product.isCorporate
      ? "Корпоративный"
      : product.isKids
        ? "Детский"
        : product.tags[0] ?? null,
    badge,
  };
}

export function productImage(product: {
  images?: string[] | null;
}): string {
  return product.images?.[0] || "/images/placeholder.svg";
}
