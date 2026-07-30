import { prisma } from "@/lib/prisma";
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
