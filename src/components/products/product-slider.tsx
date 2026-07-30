"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ProductSliderProps = {
  products: ProductCardData[];
  className?: string;
};

export function ProductSlider({ products, className }: ProductSliderProps) {
  const ref = React.useRef<HTMLDivElement>(null);

  const scrollBy = (dir: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 360), behavior: "smooth" });
  };

  if (products.length === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        Скоро здесь появятся популярные наборы
      </p>
    );
  }

  return (
    <div className={cn("relative", className)}>
      <div className="mb-4 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="rounded-full"
          onClick={() => scrollBy(-1)}
          aria-label="Назад"
        >
          <ChevronLeft />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="rounded-full"
          onClick={() => scrollBy(1)}
          aria-label="Вперёд"
        >
          <ChevronRight />
        </Button>
      </div>
      <div
        ref={ref}
        className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:gap-5"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[70%] shrink-0 snap-start sm:w-[45%] md:w-[32%] lg:w-[23%]"
          >
            <ProductCard product={product} />
          </div>
        ))}
        <div className="w-2 shrink-0" aria-hidden />
      </div>
    </div>
  );
}
