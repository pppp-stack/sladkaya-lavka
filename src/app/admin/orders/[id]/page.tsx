import Link from "next/link";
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
