"use client";

import * as React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { formatPrice, cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart";

export type ConstructorSweet = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string | null;
  category: string;
  isAvailable: boolean;
};

type ConstructorClientProps = {
  sweets: ConstructorSweet[];
};

export function ConstructorClient({ sweets }: ConstructorClientProps) {
  const addItem = useCartStore((s) => s.addItem);
  const [selected, setSelected] = React.useState<Record<string, number>>({});
  const [setName, setSetName] = React.useState("Мой набор");
  const [comment, setComment] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<string>("все");

  const categories = React.useMemo(() => {
    const set = new Set(sweets.map((s) => s.category));
    return ["все", ...Array.from(set)];
  }, [sweets]);

  const filtered = React.useMemo(() => {
    if (activeCategory === "все") return sweets;
    return sweets.filter((s) => s.category === activeCategory);
  }, [sweets, activeCategory]);

  const selectedItems = sweets.filter((s) => (selected[s.id] ?? 0) > 0);

  const total = selectedItems.reduce(
    (sum, item) => sum + item.price * (selected[item.id] ?? 0),
    0,
  );

  const totalQty = selectedItems.reduce(
    (sum, item) => sum + (selected[item.id] ?? 0),
    0,
  );

  const setQty = (id: string, qty: number) => {
    if (qty <= 0) {
      setSelected((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      return;
    }
    setSelected((prev) => ({ ...prev, [id]: Math.min(qty, 99) }));
  };

  const addOne = (id: string) => setQty(id, (selected[id] ?? 0) + 1);
  const removeOne = (id: string) => setQty(id, (selected[id] ?? 0) - 1);
  const clearAll = () => setSelected({});

  const addToCart = () => {
    if (selectedItems.length === 0) {
      toast.error("Выберите хотя бы одну сладость");
      return;
    }
    if (!setName.trim()) {
      toast.error("Придумайте название набора");
      return;
    }

    const composition = selectedItems.flatMap((item) => {
      const qty = selected[item.id] ?? 1;
      return Array.from({ length: qty }, () => item.name);
    });

    const cover =
      selectedItems[0]?.image || "/images/constructor-hero.jpg";

    addItem({
      productId: `custom-${Date.now()}`,
      name: setName.trim(),
      price: total,
      image: cover,
      quantity: 1,
      custom: {
        composition,
        sweetItemIds: selectedItems.map((i) => i.id),
        note: comment.trim() || undefined,
      },
    });

    toast.success("Набор добавлен в корзину");
  };

  if (sweets.length === 0) {
    return (
      <Container className="py-24 text-center">
        <h1 className="font-display text-3xl font-medium">Конструктор</h1>
        <p className="mt-4 text-muted-foreground">
          Позиции временно недоступны. Загляните в{" "}
          <Link href="/catalog" className="underline">
            каталог
          </Link>
          .
        </p>
      </Container>
    );
  }

  return (
    <div className="pb-28 pt-8 sm:pt-12">
      <Container className="mb-12">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card">
          <div className="grid lg:grid-cols-2">
            <div className="flex flex-col justify-center space-y-5 p-8 sm:p-12 animate-[fade-in_0.6s_ease-out]">
              <Badge variant="accent" className="w-fit">
                Конструктор
              </Badge>
              <h1 className="font-display text-3xl font-medium tracking-tight sm:text-4xl lg:text-5xl">
                Соберите свой набор
              </h1>
              <p className="max-w-md leading-relaxed text-muted-foreground">
                Выбирайте сладости из 90-х, задайте название и комментарий —
                итоговая стоимость считается мгновенно.
              </p>
              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="size-4 text-accent" />
                  {sweets.length} позиций
                </span>
                <span>·</span>
                <span>От 55 ₽ за штуку</span>
              </div>
            </div>
            <div className="relative min-h-[240px] lg:min-h-[360px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/constructor-hero.jpg"
                alt="Сладости для конструктора"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent lg:bg-gradient-to-l" />
            </div>
          </div>
        </div>
      </Container>

      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm capitalize transition-colors",
                    activeCategory === cat
                      ? "bg-foreground text-background"
                      : "bg-muted text-muted-foreground hover:text-foreground",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((item) => {
                const qty = selected[item.id] ?? 0;
                const active = qty > 0;
                const src = item.image || "/images/placeholder.svg";
                return (
                  <article
                    key={item.id}
                    className={cn(
                      "group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-1",
                      active
                        ? "border-accent shadow-[0_0_0_1px_rgba(226,59,90,0.25)]"
                        : "border-border hover:border-foreground/15",
                    )}
                  >
                    <div className="relative aspect-square overflow-hidden bg-muted">
                      {/* Native img avoids Next optimizer crash on missing/svg assets */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {active && (
                        <span className="absolute right-3 top-3 flex h-7 min-w-7 items-center justify-center rounded-full bg-accent px-2 text-xs font-medium text-accent-foreground">
                          ×{qty}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          {item.category}
                        </p>
                        <h3 className="font-display text-lg font-medium leading-snug">
                          {item.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                        <span className="text-sm font-medium">
                          {formatPrice(item.price)}
                        </span>
                        {active ? (
                          <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-0.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              onClick={() => removeOne(item.id)}
                              aria-label="Уменьшить"
                            >
                              <Minus className="size-3.5" />
                            </Button>
                            <span className="w-6 text-center text-sm tabular-nums">
                              {qty}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              onClick={() => addOne(item.id)}
                              aria-label="Увеличить"
                            >
                              <Plus className="size-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addOne(item.id)}
                          >
                            Добавить
                          </Button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-medium">Ваш набор</h2>
                {selectedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-accent"
                  >
                    <Trash2 className="size-3.5" />
                    Очистить
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="set-name">Название набора</Label>
                <Input
                  id="set-name"
                  value={setName}
                  onChange={(e) => setSetName(e.target.value)}
                  placeholder="Например: Для команды продаж"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="set-comment">Комментарий</Label>
                <Textarea
                  id="set-comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  placeholder="Пожелания к упаковке, открытке, составу…"
                />
              </div>

              <div className="max-h-56 space-y-2 overflow-y-auto border-t border-border pt-4">
                {selectedItems.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    Пока пусто — добавьте сладости слева
                  </p>
                ) : (
                  selectedItems.map((item) => {
                    const qty = selected[item.id] ?? 0;
                    const src = item.image || "/images/placeholder.svg";
                    return (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={src}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatPrice(item.price)} × {qty}
                          </p>
                        </div>
                        <p className="text-sm tabular-nums">
                          {formatPrice(item.price * qty)}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="space-y-1 border-t border-border pt-4">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Позиций / штук</span>
                  <span>
                    {selectedItems.length} / {totalQty}
                  </span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-sm">Итого</span>
                  <span className="font-display text-3xl font-medium tracking-tight">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              <Button
                type="button"
                variant="accent"
                size="lg"
                className="w-full"
                onClick={addToCart}
                disabled={selectedItems.length === 0}
              >
                <ShoppingBag className="size-4" />
                В корзину
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                Или выберите{" "}
                <Link
                  href="/catalog"
                  className="underline underline-offset-2 hover:text-foreground"
                >
                  готовый набор
                </Link>
              </p>
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}
