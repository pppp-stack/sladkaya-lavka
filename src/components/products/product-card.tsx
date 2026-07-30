"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/shared/smart-image";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image?: string | null;
  category?: string | null;
  badge?: string | null;
};

type ProductCardProps = {
  product: ProductCardData;
  className?: string;
};

export function ProductCard({ product, className }: ProductCardProps) {
  const reduce = useReducedMotion();
  const addItem = useCartStore((s) => s.addItem);

  const addToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image || "/images/placeholder.svg",
      quantity: 1,
    });
    toast.success("Добавлено в корзину");
  };

  return (
    <motion.div
      whileHover={reduce ? undefined : { y: -6 }}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
      className={cn("h-full", className)}
    >
      <Link
        href={`/product/${product.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-[0_8px_30px_rgba(255,77,141,0.06)] transition-shadow hover:shadow-[0_16px_40px_rgba(255,77,141,0.12)]"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-accent-soft/40">
          <SmartImage
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
            sizes="(max-width: 768px) 50vw, 20vw"
          />
          {product.badge && (
            <Badge className="absolute left-3 top-3 rounded-full border-0 bg-accent px-3 py-1 text-white">
              {product.badge}
            </Badge>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
          <h3 className="line-clamp-2 text-base font-extrabold leading-snug tracking-tight transition-colors group-hover:text-accent sm:text-lg">
            {product.name}
          </h3>
          <div className="mt-auto flex items-center justify-between gap-2 pt-1">
            <p className="text-base font-extrabold tabular-nums">
              {formatPrice(product.price)}
            </p>
            <button
              type="button"
              onClick={addToCart}
              aria-label="В корзину"
              className="flex size-10 items-center justify-center rounded-full bg-accent text-white shadow-md transition-transform hover:scale-105 active:scale-95"
            >
              <ShoppingCart className="size-4" />
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
