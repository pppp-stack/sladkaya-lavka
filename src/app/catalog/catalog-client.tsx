"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProductGrid } from "@/components/products/product-grid";
import type { ProductCardData } from "@/components/products/product-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import type { ProductSort } from "@/actions/catalog";

const HOLIDAY_TAGS = [
  "новый год",
  "23 февраля",
  "8 марта",
  "выпускной",
] as const;

type FiltersState = {
  q: string;
  corporate: boolean;
  kids: boolean;
  tags: string[];
  sort: ProductSort;
  min: number;
  max: number;
};

type CatalogClientProps = {
  initialProducts: ProductCardData[];
  initialFilters: FiltersState;
};

export function CatalogClient({
  initialProducts,
  initialFilters,
}: CatalogClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [filters, setFilters] = React.useState(initialFilters);
  const [searchDraft, setSearchDraft] = React.useState(initialFilters.q);

  React.useEffect(() => {
    setFilters(initialFilters);
    setSearchDraft(initialFilters.q);
  }, [initialFilters]);

  const applyFilters = React.useCallback(
    (next: FiltersState) => {
      const params = new URLSearchParams();
      if (next.q.trim()) params.set("q", next.q.trim());
      if (next.corporate) params.set("corporate", "1");
      if (next.kids) params.set("kids", "1");
      if (next.tags.length) params.set("tags", next.tags.join(","));
      if (next.sort && next.sort !== "popularity") params.set("sort", next.sort);
      if (next.min > 0) params.set("min", String(next.min));
      if (next.max < 5000) params.set("max", String(next.max));
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, router],
  );

  const update = (patch: Partial<FiltersState>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    applyFilters(next);
  };

  const toggleTag = (tag: string) => {
    const tags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    update({ tags });
  };

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-10">
        <SectionHeading
          eyebrow="Каталог"
          title="Наборы и сладости"
          description="Фильтруйте по поводу, бюджету и формату — или просто найдите свой вкус 90-х."
        />

        <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
          <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
            <div className="space-y-3">
              <Label htmlFor="catalog-search">Поиск</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="catalog-search"
                    value={searchDraft}
                    onChange={(e) => setSearchDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") update({ q: searchDraft });
                    }}
                    placeholder="Название или вкус"
                    className="pl-9"
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => update({ q: searchDraft })}
                >
                  Найти
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <Label>Цена</Label>
              <Slider
                min={0}
                max={5000}
                step={100}
                value={[filters.min, filters.max]}
                onValueCommit={(value) =>
                  update({ min: value[0] ?? 0, max: value[1] ?? 5000 })
                }
                onValueChange={(value) =>
                  setFilters((f) => ({
                    ...f,
                    min: value[0] ?? 0,
                    max: value[1] ?? 5000,
                  }))
                }
              />
              <p className="text-sm text-muted-foreground">
                {formatPrice(filters.min)} — {formatPrice(filters.max)}
              </p>
            </div>

            <div className="space-y-3">
              <Label>Формат</Label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={filters.corporate}
                  onCheckedChange={(v) => update({ corporate: v === true })}
                />
                Корпоративные
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={filters.kids}
                  onCheckedChange={(v) => update({ kids: v === true })}
                />
                Детские
              </label>
            </div>

            <div className="space-y-3">
              <Label>Повод</Label>
              <div className="flex flex-wrap gap-2">
                {HOLIDAY_TAGS.map((tag) => {
                  const active = filters.tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className="focus-visible:outline-none"
                    >
                      <Badge variant={active ? "accent" : "outline"}>
                        {tag}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => {
                const reset: FiltersState = {
                  q: "",
                  corporate: false,
                  kids: false,
                  tags: [],
                  sort: "popularity",
                  min: 0,
                  max: 5000,
                };
                setSearchDraft("");
                setFilters(reset);
                applyFilters(reset);
              }}
            >
              Сбросить фильтры
            </Button>
          </aside>

          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Найдено: {initialProducts.length}
              </p>
              <Select
                value={filters.sort}
                onValueChange={(v) => update({ sort: v as ProductSort })}
              >
                <SelectTrigger className="w-full sm:w-[220px]">
                  <SelectValue placeholder="Сортировка" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popularity">По популярности</SelectItem>
                  <SelectItem value="price_asc">Сначала дешевле</SelectItem>
                  <SelectItem value="price_desc">Сначала дороже</SelectItem>
                  <SelectItem value="new">Сначала новинки</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <ProductGrid products={initialProducts} />
          </div>
        </div>
      </Container>
    </div>
  );
}
