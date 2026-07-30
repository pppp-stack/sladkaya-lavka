import Link from "next/link";
import { QuizLeadStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/utils";
import { QUIZ_LEAD_STATUS_LABELS } from "@/lib/admin-labels";
import { StatCard } from "@/components/admin/stat-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getConfiguratorAnalytics } from "@/actions/admin-configurator";
import { QuizLeadStatusSelect } from "@/components/admin/quiz-lead-actions";

export default async function AdminConfiguratorPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status =
    params.status && params.status !== "ALL"
      ? (params.status as QuizLeadStatus)
      : undefined;

  const [analytics, leads] = await Promise.all([
    getConfiguratorAnalytics(),
    prisma.quizLead.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { company: { contains: q, mode: "insensitive" } },
                { phone: { contains: q, mode: "insensitive" } },
                { email: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Конфигуратор
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Заявки, конверсия и популярные ответы
          </p>
        </div>
        <Button asChild variant="outline">
          <a href="/api/admin/configurator/export">Экспорт Excel</a>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Прохождения" value={String(analytics.starts)} />
        <StatCard title="Завершения" value={String(analytics.completes)} />
        <StatCard title="Заявки" value={String(analytics.leads)} />
        <StatCard
          title="Конверсия → заявка"
          value={`${analytics.contactRate}%`}
          hint={`До конца: ${analytics.completionRate}%`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Популярный повод" value={analytics.popularOccasion} />
        <StatCard title="Популярный бюджет" value={analytics.popularBudget} />
        <StatCard title="Популярное кол-во" value={analytics.popularCount} />
      </div>

      <form method="get" className="flex flex-wrap gap-3">
        <Input
          name="q"
          defaultValue={q}
          placeholder="Поиск: имя, компания, телефон, email"
          className="max-w-sm"
        />
        <select
          name="status"
          defaultValue={status ?? "ALL"}
          className="h-11 rounded-lg border border-border bg-card px-3 text-sm"
        >
          <option value="ALL">Все статусы</option>
          {Object.entries(QUIZ_LEAD_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Button type="submit" variant="secondary">
          Применить
        </Button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Дата</th>
              <th className="px-4 py-3 font-medium">Имя</th>
              <th className="px-4 py-3 font-medium">Компания</th>
              <th className="px-4 py-3 font-medium">Телефон</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Кол-во</th>
              <th className="px-4 py-3 font-medium">Бюджет</th>
              <th className="px-4 py-3 font-medium">Статус</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  Заявок пока нет
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr
                  key={lead.id}
                  className="border-b border-border last:border-0"
                >
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(lead.createdAt, "d MMM yyyy HH:mm")}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/configurator/${lead.id}`}
                      className="font-medium hover:text-accent"
                    >
                      {lead.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{lead.company}</td>
                  <td className="px-4 py-3">{lead.phone}</td>
                  <td className="px-4 py-3">{lead.email}</td>
                  <td className="px-4 py-3">{lead.employeeCount}</td>
                  <td className="px-4 py-3">{lead.budget}</td>
                  <td className="px-4 py-3">
                    <QuizLeadStatusSelect id={lead.id} status={lead.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
