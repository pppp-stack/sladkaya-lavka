import {
  ProductCard,
  type ProductCardData,
} from "@/components/products/product-card";
import { cn } from "@/lib/utils";

type ProductGridProps = {
  products: ProductCardData[];
  className?: string;
  emptyMessage?: string;
};

export function ProductGrid({
  products,
  className,
  emptyMessage = "Товары не найдены",
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <p className="py-16 text-center text-muted-foreground">{emptyMessage}</p>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4",
        className
      )}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
