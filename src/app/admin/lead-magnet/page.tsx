import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default async function AdminLeadMagnetPage() {
  const [total, downloads] = await Promise.all([
    prisma.leadMagnetDownload.count(),
    prisma.leadMagnetDownload.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Лид-магнит
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Скачивания PDF «10 идей корпоративных подарков»
          </p>
        </div>
        <Button asChild variant="outline">
          <a href="/api/admin/lead-magnet/export">Экспорт Excel</a>
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">Всего скачиваний</p>
        <p className="font-display text-4xl font-bold tracking-tight">{total}</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Дата</th>
                <th className="px-4 py-3">Имя</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Источник</th>
                <th className="px-4 py-3">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {downloads.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    Скачиваний пока нет
                  </td>
                </tr>
              ) : (
                downloads.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {formatDate(row.createdAt, "d MMM yyyy, HH:mm")}
                    </td>
                    <td className="px-4 py-3 font-medium">{row.name}</td>
                    <td className="px-4 py-3">{row.email}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {row.source}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {row.pdfName}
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
