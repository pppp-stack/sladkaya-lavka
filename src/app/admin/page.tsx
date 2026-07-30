import Link from "next/link";
import { getDashboardStats } from "@/actions/admin";
import { StatCard } from "@/components/admin/stat-card";
import { formatPrice } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight">
          Дашборд
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Краткая сводка по заказам, выручке и заявкам
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Заказы" value={String(stats.ordersCount)} hint="Без отменённых" />
        <StatCard title="Выручка" value={formatPrice(stats.totalRevenue)} />
        <StatCard title="Новые заявки" value={String(stats.leadsNew)} />
        <StatCard
          title="Популярные товары"
          value={String(stats.popularProducts.length)}
          hint="В витрине"
        />
      </div>

      <Card className="shadow-none">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Популярные товары</CardTitle>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/products">Все товары</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {stats.popularProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Пока нет отмеченных товаров</p>
          ) : (
            <ul className="divide-y divide-border">
              {stats.popularProducts.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-foreground">{p.name}</p>
                    <p className="text-muted-foreground">Остаток: {p.stock}</p>
                  </div>
                  <p className="font-medium">{formatPrice(p.price)}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}