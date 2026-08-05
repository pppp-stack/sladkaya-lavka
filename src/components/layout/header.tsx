"use client";

import * as React from "react";
import Link from "next/link";
import {
  LayoutGrid,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  Candy,
} from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart";

const navLinks = [
  { href: "/about", label: "О компании" },
  { href: "/corporate", label: "Корпоративным клиентам" },
  { href: "/configurator", label: "Конфигуратор" },
  { href: "/cases", label: "Кейсы" },
  { href: "/reviews", label: "Отзывы" },
  { href: "/blog", label: "Блог" },
  { href: "/contacts", label: "Контакты" },
];

export function Header() {
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const items = useCartStore((s) => s.items);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <Container className="flex h-[4.25rem] items-center justify-between gap-4 lg:h-[5rem]">
        <div className="flex items-center gap-3">
          <Link href="/" className="group flex items-center gap-2">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-accent-soft text-accent transition-transform group-hover:scale-105">
              <Candy className="size-5" />
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-[1.35rem]">
              Сладкая лавка
            </span>
          </Link>

          <Button
            asChild
            variant="secondary"
            className="hidden rounded-full bg-muted px-4 font-semibold text-foreground hover:bg-muted/80 sm:inline-flex"
          >
            <Link href="/catalog">
              <LayoutGrid className="size-4" />
              Каталог
            </Link>
          </Button>
        </div>

        <nav className="hidden items-center gap-6 xl:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-muted-foreground transition-colors hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" asChild className="rounded-full">
            <Link href="/catalog" aria-label="Поиск">
              <Search />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" asChild className="rounded-full">
            <Link href="/account" aria-label="Личный кабинет">
              <User />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="relative rounded-full"
          >
            <Link href="/cart" aria-label="Корзина">
              <ShoppingBag />
              {mounted && count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full xl:hidden"
            onClick={() => setOpen(true)}
            aria-label="Открыть меню"
          >
            <Menu />
          </Button>
        </div>
      </Container>

      <div
        className={cn(
          "fixed inset-0 z-50 xl:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <div
          className={cn(
            "absolute inset-0 bg-foreground/30 transition-opacity",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setOpen(false)}
        />
        <aside
          className={cn(
            "absolute right-0 top-0 flex h-full w-[min(100%,20rem)] flex-col bg-card shadow-xl transition-transform duration-300",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex h-16 items-center justify-between px-5">
            <span className="font-display text-lg font-extrabold">Меню</span>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={() => setOpen(false)}
            >
              <X />
            </Button>
          </div>
          <nav className="flex flex-col gap-1 px-3 pb-8">
            <Link
              href="/catalog"
              onClick={() => setOpen(false)}
              className="rounded-2xl bg-muted px-4 py-3 text-base font-bold"
            >
              Каталог
            </Link>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-base font-semibold hover:bg-muted"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/configurator"
              onClick={() => setOpen(false)}
              className="rounded-2xl px-4 py-3 text-base font-semibold hover:bg-muted"
            >
              Конфигуратор
            </Link>
            <Link
              href="/delivery"
              onClick={() => setOpen(false)}
              className="rounded-2xl px-4 py-3 text-base font-semibold hover:bg-muted"
            >
              Доставка и оплата
            </Link>
          </nav>
        </aside>
      </div>
    </header>
  );
}
