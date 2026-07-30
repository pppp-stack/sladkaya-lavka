"use client";

import * as React from "react";
import { SmartImage } from "@/components/shared/smart-image";
import { toast } from "sonner";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProductGrid } from "@/components/products/product-grid";
import type { ProductCardData } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatPrice } from "@/lib/utils";
import { productImage } from "@/lib/product-card";
import { useCartStore } from "@/store/cart";
import { submitQuickOrderLead } from "@/actions/leads";
import type { Product, ProductVariant } from "@/types";

type ProductPageClientProps = {
  product: Product;
  similar: ProductCardData[];
};

function parseVariants(raw: Product["variants"]): ProductVariant[] {
  if (!raw || !Array.isArray(raw)) return [];
  return raw as ProductVariant[];
}

export function ProductPageClient({
  product,
  similar,
}: ProductPageClientProps) {
  const addItem = useCartStore((s) => s.addItem);
  const variants = parseVariants(product.variants);
  const images =
    product.images.length > 0
      ? product.images
      : ["/images/placeholder.svg"];

  const [activeImage, setActiveImage] = React.useState(0);
  const [variantId, setVariantId] = React.useState(variants[0]?.id ?? "");
  const [qty, setQty] = React.useState(1);
  const [quickOpen, setQuickOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  const selectedVariant = variants.find((v) => v.id === variantId);
  const price = selectedVariant?.price ?? product.price;

  const handleAdd = () => {
    addItem({
      productId: product.id,
      name: selectedVariant
        ? `${product.name} — ${selectedVariant.name}`
        : product.name,
      price,
      image: productImage(product),
      quantity: qty,
    });
    toast.success("Добавлено в корзину");
  };

  const handleQuickOrder = async (formData: FormData) => {
    setPending(true);
    try {
      const result = await submitQuickOrderLead({
        name: String(formData.get("name") || ""),
        phone: String(formData.get("phone") || ""),
        email: String(formData.get("email") || ""),
        productId: product.id,
        productName: product.name,
        quantity: Number(formData.get("quantity") || qty),
        comment: String(formData.get("comment") || ""),
      });
      if (result.success) {
        toast.success("Заявка отправлена! Мы свяжемся с вами.");
        setQuickOpen(false);
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="space-y-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-gradient-to-br from-[#F7E8EC] via-[#F3D4DC] to-[#E8C4B8]">
              <SmartImage
                src={images[activeImage]}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border ${
                      i === activeImage
                        ? "border-accent"
                        : "border-border"
                    }`}
                  >
                    <SmartImage
                      src={src}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {product.isNew && <Badge variant="accent">Новинка</Badge>}
                {product.isPopular && <Badge variant="secondary">Хит</Badge>}
                {product.isCorporate && (
                  <Badge variant="outline">Корпоративный</Badge>
                )}
                {product.isKids && <Badge variant="outline">Детский</Badge>}
              </div>
              <h1 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
                {product.name}
              </h1>
              <p className="text-muted-foreground">{product.shortDescription}</p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-medium">
                {formatPrice(price)}
              </span>
              {product.oldPrice && product.oldPrice > price && (
                <span className="text-muted-foreground line-through">
                  {formatPrice(product.oldPrice)}
                </span>
              )}
            </div>

            {variants.length > 0 && (
              <div className="space-y-2">
                <Label>Вариант</Label>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v) => (
                    <Button
                      key={v.id}
                      type="button"
                      size="sm"
                      variant={variantId === v.id ? "accent" : "outline"}
                      onClick={() => setVariantId(v.id)}
                    >
                      {v.name}
                      {v.price != null ? ` · ${formatPrice(v.price)}` : ""}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-2">
                <Label htmlFor="qty">Количество</Label>
                <Input
                  id="qty"
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) =>
                    setQty(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="w-24"
                />
              </div>
              <Button variant="accent" size="lg" onClick={handleAdd}>
                В корзину
              </Button>
              <Dialog open={quickOpen} onOpenChange={setQuickOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="lg">
                    Быстрый заказ
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Быстрый заказ</DialogTitle>
                    <DialogDescription>
                      Оставьте контакты — перезвоним и подтвердим {product.name}.
                    </DialogDescription>
                  </DialogHeader>
                  <form action={handleQuickOrder} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="qo-name">Имя</Label>
                      <Input id="qo-name" name="name" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="qo-phone">Телефон</Label>
                      <Input id="qo-phone" name="phone" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="qo-email">Email</Label>
                      <Input id="qo-email" name="email" type="email" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="qo-qty">Количество</Label>
                      <Input
                        id="qo-qty"
                        name="quantity"
                        type="number"
                        min={1}
                        defaultValue={qty}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="qo-comment">Комментарий</Label>
                      <Textarea id="qo-comment" name="comment" rows={3} />
                    </div>
                    <DialogFooter>
                      <Button type="submit" variant="accent" disabled={pending}>
                        {pending ? "Отправка…" : "Отправить"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-3 border-t border-border pt-6">
              <h2 className="font-display text-xl font-medium">Описание</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            </div>

            {product.composition.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-display text-xl font-medium">Состав</h2>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {product.composition.map((item) => (
                    <li
                      key={item}
                      className="text-sm text-muted-foreground before:mr-2 before:text-accent before:content-['•']"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {similar.length > 0 && (
          <section className="space-y-8">
            <SectionHeading
              eyebrow="Ещё"
              title="Похожие наборы"
              description="Может подойти, если выбираете подарок под похожий повод."
            />
            <ProductGrid products={similar} />
          </section>
        )}
      </Container>
    </div>
  );
}
