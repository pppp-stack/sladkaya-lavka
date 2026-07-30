# -*- coding: utf-8 -*-
from pathlib import Path
ROOT = Path(r"C:\Users\RobotComp.ru\Receptions\sladkaya-lavka")
FILES = {}

FILES[r"src\app\admin\orders\[id]\page.tsx"] = r'''import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPrice } from "@/lib/utils";
import { ORDER_STATUS_LABELS } from "@/lib/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { OrderCommentForm } from "@/components/admin/order-comment-form";

type Props = { params: Promise<{ id: string }> };

export default async function AdminOrderDetailPage({ params }: Props) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { product: true } },
      user: { select: { email: true, name: true } },
    },
  });
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Заказ
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium tracking-tight">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatDate(order.createdAt, "d MMMM yyyy, HH:mm")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="secondary">{ORDER_STATUS_LABELS[order.status]}</Badge>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/orders">К списку</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="shadow-none lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Позиции</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                  <div>
                    <p className="font-medium">
                      {item.product?.name ?? item.customName ?? "Позиция"}
                    </p>
                    <p className="text-muted-foreground">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <Separator />
            <div className="flex justify-between text-base font-medium">
              <span>Итого</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle className="text-lg">Клиент</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p><span className="text-muted-foreground">Имя:</span> {order.name}</p>
              <p><span className="text-muted-foreground">Телефон:</span> {order.phone}</p>
              <p><span className="text-muted-foreground">Email:</span> {order.email}</p>
              {order.company ? (
                <p><span className="text-muted-foreground">Компания:</span> {order.company}</p>
              ) : null}
              {order.inn ? (
                <p><span className="text-muted-foreground">ИНН:</span> {order.inn}</p>
              ) : null}
              {order.comment ? (
                <p><span className="text-muted-foreground">Комментарий:</span> {order.comment}</p>
              ) : null}
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader>
              <CardTitle className="text-lg">Статус</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderStatusForm orderId={order.id} status={order.status} />
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader>
              <CardTitle className="text-lg">Счёт</CardTitle>
            </CardHeader>
            <CardContent>
              {order.invoicePdfPath ? (
                <Button asChild variant="outline" size="sm">
                  <a href={order.invoicePdfPath} target="_blank" rel="noreferrer">
                    Открыть PDF
                  </a>
                </Button>
              ) : (
                <p className="text-sm text-muted-foreground">PDF ещё не сформирован</p>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader>
              <CardTitle className="text-lg">Заметка</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderCommentForm
                orderId={order.id}
                adminComment={order.adminComment}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
'''

FILES[r"src\components\admin\lead-actions.tsx"] = r'''"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { markLeadProcessed } from "@/actions/admin";

export function LeadActions({ id, processed }: { id: string; processed: boolean }) {
  const [pending, startTransition] = useTransition();

  if (processed) {
    return <span className="text-xs text-muted-foreground">Обработана</span>;
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          try {
            await markLeadProcessed(id);
            toast.success("Заявка отмечена");
          } catch {
            toast.error("Ошибка обновления");
          }
        });
      }}
    >
      Обработано
    </Button>
  );
}
'''

FILES[r"src\app\admin\leads\page.tsx"] = r'''import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { LEAD_TYPE_LABELS } from "@/lib/admin";
import { Badge } from "@/components/ui/badge";
import { LeadActions } from "@/components/admin/lead-actions";

export default async function AdminLeadsPage() {
  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight">Заявки</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Квиз, корпоративные и быстрые заявки
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Дата</th>
                <th className="px-4 py-3 font-medium">Тип</th>
                <th className="px-4 py-3 font-medium">Контакт</th>
                <th className="px-4 py-3 font-medium">Данные</th>
                <th className="px-4 py-3 font-medium">Статус</th>
                <th className="px-4 py-3 font-medium text-right">Действие</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    Заявок нет
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="align-top">
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {formatDate(lead.createdAt, "d MMM yyyy, HH:mm")}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{LEAD_TYPE_LABELS[lead.type]}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{lead.name ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">{lead.phone ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">{lead.email ?? ""}</p>
                      {lead.company ? (
                        <p className="text-xs text-muted-foreground">{lead.company}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 max-w-sm">
                      <pre className="whitespace-pre-wrap break-words font-sans text-xs text-muted-foreground">
                        {JSON.stringify(lead.payload, null, 2)}
                      </pre>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={lead.status === "NEW" ? "accent" : "secondary"}>
                        {lead.status === "NEW" ? "Новая" : "Обработана"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <LeadActions id={lead.id} processed={lead.status === "PROCESSED"} />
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

FILES[r"src\app\admin\analytics\page.tsx"] = r'''import { getAnalytics } from "@/actions/admin";
import { StatCard } from "@/components/admin/stat-card";
import { formatPrice } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminAnalyticsPage() {
  const data = await getAnalytics();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight">Аналитика</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Заказы, выручка, конверсия квиза и корпоративные заявки
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Заказы" value={String(data.ordersCount)} />
        <StatCard title="Выручка" value={formatPrice(data.totalRevenue)} />
        <StatCard
          title="Конверсия квиза"
          value={`${data.quizConversion}%`}
          hint={`${data.quizLeads} из ${data.leadsTotal} заявок`}
        />
        <StatCard title="Корпоративные заявки" value={String(data.corporateLeads)} />
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-lg">Популярные товары</CardTitle>
        </CardHeader>
        <CardContent>
          {data.popularProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Недостаточно данных по продажам</p>
          ) : (
            <ul className="divide-y divide-border">
              {data.popularProducts.map((row) => (
                <li
                  key={row.product!.id}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{row.product!.name}</p>
                    <p className="text-muted-foreground">{formatPrice(row.product!.price)}</p>
                  </div>
                  <p className="font-medium">{row.quantity} шт.</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
'''

for rel, content in FILES.items():
    path = ROOT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")
    print("wrote", rel, path.stat().st_size)
