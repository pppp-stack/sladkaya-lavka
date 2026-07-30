"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";

function customKeyOf(custom?: { composition?: string[]; sweetItemIds?: string[]; note?: string }) {
  if (!custom) return "";
  return JSON.stringify(custom);
}

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const totalPrice = useCartStore((s) => s.totalPrice);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="pb-24 pt-12 sm:pt-16">
        <Container>
          <SectionHeading title="Корзина" description="Загрузка…" />
        </Container>
      </div>
    );
  }

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-10">
        <SectionHeading
          eyebrow="Заказ"
          title="Корзина"
          description="Проверьте состав и количество перед оформлением."
        />

        {items.length === 0 ? (
          <div className="space-y-6 py-12 text-center">
            <p className="text-muted-foreground">Корзина пока пуста</p>
            <Button variant="accent" asChild>
              <Link href="/catalog">Перейти в каталог</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
            <ul className="space-y-6">
              {items.map((item) => {
                const key = customKeyOf(item.custom);
                return (
                  <li
                    key={`${item.productId}-${key}`}
                    className="flex gap-4 border-b border-border pb-6"
                  >
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-[#F7E8EC] to-[#E8C4B8]">
                      <Image
                        src={item.image || "/images/placeholder.svg"}
                        alt={item.name}
                        fill
                        unoptimized={(item.image || "").endsWith(".svg")}
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <p className="font-display text-lg font-medium leading-snug">
                          {item.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 rounded-lg border border-border">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity - 1,
                                key,
                              )
                            }
                            aria-label="Уменьшить"
                          >
                            <Minus className="size-3.5" />
                          </Button>
                          <span className="w-8 text-center text-sm">
                            {item.quantity}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity + 1,
                                key,
                              )
                            }
                            aria-label="Увеличить"
                          >
                            <Plus className="size-3.5" />
                          </Button>
                        </div>
                        <p className="min-w-[5rem] text-right text-sm font-medium">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(item.productId, key)}
                          aria-label="Удалить"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <aside className="h-fit space-y-4 rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-24">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Итого</span>
                <span className="font-display text-2xl font-medium">
                  {formatPrice(totalPrice())}
                </span>
              </div>
              <Button variant="accent" size="lg" className="w-full" asChild>
                <Link href="/checkout">Оформить заказ</Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/catalog">Продолжить покупки</Link>
              </Button>
            </aside>
          </div>
        )}
      </Container>
    </div>
  );
}
