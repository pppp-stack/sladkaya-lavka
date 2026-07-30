# -*- coding: utf-8 -*-
from pathlib import Path

ROOT = Path(r"C:\Users\RobotComp.ru\Receptions\sladkaya-lavka")

FILES = {}

FILES[r"src\app\admin\products\[id]\edit\page.tsx"] = r'''import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = { params: Promise<{ id: string }> };

export default async function AdminEditProductPage({ params }: Props) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Редактирование
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{product.name}</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/products">Назад</Link>
        </Button>
      </div>
      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-lg">Карточка товара</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductForm product={product} />
        </CardContent>
      </Card>
    </div>
  );
}
'''

FILES[r"src\components\admin\order-status-form.tsx"] = r'''"use client";

import { useTransition } from "react";
import type { OrderStatus } from "@prisma/client";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateOrderStatus } from "@/actions/admin";
import { ORDER_STATUS_LABELS } from "@/lib/admin";

const statuses = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];

type Props = {
  orderId: string;
  status: OrderStatus;
};

export function OrderStatusForm({ orderId, status }: Props) {
  const [pending, startTransition] = useTransition();

  return (
    <Select
      defaultValue={status}
      disabled={pending}
      onValueChange={(value) => {
        startTransition(async () => {
          try {
            await updateOrderStatus(orderId, value as OrderStatus);
            toast.success("Статус обновлён");
          } catch {
            toast.error("Не удалось обновить статус");
          }
        });
      }}
    >
      <SelectTrigger className="w-[220px]">
        <SelectValue placeholder="Статус" />
      </SelectTrigger>
      <SelectContent>
        {statuses.map((s) => (
          <SelectItem key={s} value={s}>
            {ORDER_STATUS_LABELS[s]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
'''

FILES[r"src\components\admin\order-comment-form.tsx"] = r'''import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { updateOrderComment } from "@/actions/admin";

type Props = {
  orderId: string;
  adminComment?: string | null;
};

export function OrderCommentForm({ orderId, adminComment }: Props) {
  const action = updateOrderComment.bind(null, orderId);

  return (
    <form action={action} className="space-y-3">
      <Label htmlFor="adminComment">Комментарий администратора</Label>
      <Textarea
        id="adminComment"
        name="adminComment"
        defaultValue={adminComment ?? ""}
        placeholder="Внутренняя заметка по заказу"
      />
      <Button type="submit" size="sm">
        Сохранить комментарий
      </Button>
    </form>
  );
}
'''

FILES[r"src\components\admin\orders-toolbar.tsx"] = r'''"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { OrderStatus } from "@prisma/client";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORDER_STATUS_LABELS } from "@/lib/admin";

const statuses = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];

export function OrdersToolbar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const status = searchParams.get("status") ?? "ALL";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        value={status}
        onValueChange={(value) => {
          const params = new URLSearchParams(searchParams.toString());
          if (value === "ALL") params.delete("status");
          else params.set("status", value);
          const qs = params.toString();
          router.push(qs ? `/admin/orders?${qs}` : "/admin/orders");
        }}
      >
        <SelectTrigger className="w-[220px]">
          <SelectValue placeholder="Статус" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Все статусы</SelectItem>
          {statuses.map((s) => (
            <SelectItem key={s} value={s}>
              {ORDER_STATUS_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button asChild variant="outline">
        <a
          href={`/api/admin/orders/export${status !== "ALL" ? `?status=${status}` : ""}`}
        >
          <Download className="size-4" />
          Экспорт Excel
        </a>
      </Button>

      <Button asChild variant="ghost" size="sm">
        <Link href="/admin/orders">Сбросить</Link>
      </Button>
    </div>
  );
}
'''

FILES[r"src\app\admin\orders\page.tsx"] = r'''import Link from "next/link";
import { Suspense } from "react";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPrice } from "@/lib/utils";
import { ORDER_STATUS_LABELS } from "@/lib/admin";
import { Badge } from "@/components/ui/badge";
import { OrdersToolbar } from "@/components/admin/orders-toolbar";

type Props = {
  searchParams: Promise<{ status?: string }>;
};

export default async function AdminOrdersPage({ searchParams }: Props) {
  const { status: statusParam } = await searchParams;
  const status =
    statusParam &&
    statusParam !== "ALL" &&
    statusParam in ORDER_STATUS_LABELS
      ? (statusParam as OrderStatus)
      : undefined;

  const orders = await prisma.order.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { items: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Заказы</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Список заказов с фильтром и экспортом в Excel
          </p>
        </div>
        <Suspense fallback={null}>
          <OrdersToolbar />
        </Suspense>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Номер</th>
                <th className="px-4 py-3 font-medium">Дата</th>
                <th className="px-4 py-3 font-medium">Клиент</th>
                <th className="px-4 py-3 font-medium">Сумма</th>
                <th className="px-4 py-3 font-medium">Статус</th>
                <th className="px-4 py-3 font-medium text-right"> </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    Заказов нет
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-4 py-3 font-medium">{order.orderNumber}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(order.createdAt, "d MMM yyyy, HH:mm")}
                    </td>
                    <td className="px-4 py-3">
                      <p>{order.name}</p>
                      <p className="text-xs text-muted-foreground">{order.phone}</p>
                    </td>
                    <td className="px-4 py-3">{formatPrice(order.total)}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary">
                        {ORDER_STATUS_LABELS[order.status]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="text-sm font-medium text-accent hover:underline"
                      >
                        Открыть
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
'''

print("files prepared", len(FILES))
for rel, content in FILES.items():
    path = ROOT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")
    print("wrote", rel, path.stat().st_size)
