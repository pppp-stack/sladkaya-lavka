import { getAnalytics } from "@/actions/admin";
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
