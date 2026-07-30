"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Inbox,
  Newspaper,
  BarChart3,
  LogOut,
  Sparkles,
  Briefcase,
  Megaphone,
  Gift,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { adminLogout } from "@/actions/admin";

const nav = [
  { href: "/admin", label: "Дашборд", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Товары", icon: Package },
  { href: "/admin/orders", label: "Заказы", icon: ShoppingCart },
  { href: "/admin/configurator", label: "Конфигуратор", icon: Sparkles },
  { href: "/admin/leads", label: "Заявки", icon: Inbox },
  { href: "/admin/cases", label: "Кейсы", icon: Briefcase },
  { href: "/admin/banners", label: "Акционные плашки", icon: Megaphone },
  { href: "/admin/lead-magnet", label: "Лид-магнит", icon: Gift },
  { href: "/admin/blog", label: "Блог", icon: Newspaper },
  { href: "/admin/analytics", label: "Аналитика", icon: BarChart3 },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-[#111114] text-white">
      <div className="px-5 py-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/40">
          Админ-панель
        </p>
        <h1 className="mt-1 font-display text-xl font-medium tracking-tight">
          Сладкая лавка
        </h1>
      </div>

      <Separator className="bg-white/10" />

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {nav.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-white/10 text-white"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3">
        <form action={adminLogout}>
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start gap-3 text-white/60 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="size-4" />
            Выйти
          </Button>
        </form>
      </div>
    </aside>
  );
}