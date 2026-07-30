"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatDate, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import type { CartItemCustom } from "@/types";

type OrderRow = {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: Array<{
    productId: string | null;
    name: string;
    quantity: number;
    price: number;
    image: string;
    custom?: CartItemCustom;
  }>;
};

export function AccountOrders({ orders }: { orders: OrderRow[] }) {
  const addItem = useCartStore((s) => s.addItem);

  const repeat = (order: OrderRow) => {
    for (const item of order.items) {
      addItem({
        productId: item.productId || `custom-${item.name}`,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: item.quantity,
        custom: item.custom,
      });
    }
    toast.success("Товары добавлены в корзину");
  };

  if (orders.length === 0) {
    return (
      <div className="space-y-4 py-8">
        <p className="text-muted-foreground">Заказов пока нет</p>
        <Button variant="accent" asChild>
          <Link href="/catalog">Перейти в каталог</Link>
        </Button>
      </div>
    );
  }

  return (
    <ul className="space-y-6">
      {orders.map((order) => (
        <li
          key={order.id}
          className="space-y-4 border-b border-border pb-6 last:border-0"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-lg font-medium">
                {order.orderNumber}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatDate(order.createdAt)} · {order.status}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-medium">{formatPrice(order.total)}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => repeat(order)}
              >
                Повторить
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/cart">В корзину</Link>
              </Button>
            </div>
          </div>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {order.items.map((item, i) => (
              <li key={`${order.id}-${i}`}>
                {item.name} × {item.quantity} —{" "}
                {formatPrice(item.price * item.quantity)}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
