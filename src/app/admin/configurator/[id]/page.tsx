import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { formatDate, formatPrice } from "@/lib/utils";
import { QUIZ_LEAD_STATUS_LABELS } from "@/lib/admin-labels";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  DeleteQuizLeadButton,
  QuizLeadStatusSelect,
} from "@/components/admin/quiz-lead-actions";
import { updateQuizLeadComment } from "@/actions/admin-configurator";

export default async function AdminConfiguratorLeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const lead = await prisma.quizLead.findUnique({ where: { id } });
  if (!lead) notFound();

  const rows = [
    ["Для кого", lead.recipientType],
    ["Повод", lead.occasion],
    ["Количество", lead.employeeCount],
    ["Бюджет", lead.budget],
    ["Логотип", lead.needLogo],
    ["Открытка", lead.needCard],
    ["Доставка", lead.needDelivery],
    ["Срок", lead.deadline],
    ["Имя", lead.name],
    ["Компания", lead.company],
    ["Телефон", lead.phone],
    ["Email", lead.email],
    ["Статус", QUIZ_LEAD_STATUS_LABELS[lead.status]],
    [
      "Ориентир бюджета",
      lead.estimatedBudgetMin != null && lead.estimatedBudgetMax != null
        ? `${formatPrice(lead.estimatedBudgetMin)} – ${formatPrice(lead.estimatedBudgetMax)}`
        : "—",
    ],
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Button asChild variant="ghost" className="mb-2 px-0">
            <Link href="/admin/configurator">← К списку</Link>
          </Button>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Заявка конфигуратора
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatDate(lead.createdAt, "d MMMM yyyy, HH:mm")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <QuizLeadStatusSelect id={lead.id} status={lead.status} />
          <DeleteQuizLeadButton id={lead.id} />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k} className="border-b border-border last:border-0">
                <td className="w-48 bg-muted/40 px-4 py-3 font-medium">{k}</td>
                <td className="px-4 py-3">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form
        action={async (formData) => {
          "use server";
          await updateQuizLeadComment(
            lead.id,
            String(formData.get("adminComment") || ""),
          );
        }}
        className="space-y-3"
      >
        <label className="text-sm font-medium">Комментарий администратора</label>
        <Textarea
          name="adminComment"
          defaultValue={lead.adminComment ?? ""}
          rows={4}
        />
        <Button type="submit">Сохранить комментарий</Button>
      </form>
    </div>
  );
}
