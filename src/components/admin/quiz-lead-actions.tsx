"use client";

import { QuizLeadStatus } from "@prisma/client";
import { toast } from "sonner";
import { QUIZ_LEAD_STATUS_LABELS } from "@/lib/admin-labels";
import {
  deleteQuizLead,
  updateQuizLeadStatus,
} from "@/actions/admin-configurator";
import { Button } from "@/components/ui/button";

export function QuizLeadStatusSelect({
  id,
  status,
}: {
  id: string;
  status: QuizLeadStatus;
}) {
  return (
    <select
      defaultValue={status}
      className="h-9 rounded-md border border-border bg-card px-2 text-xs"
      onChange={async (e) => {
        try {
          await updateQuizLeadStatus(id, e.target.value as QuizLeadStatus);
          toast.success("Статус обновлён");
        } catch {
          toast.error("Не удалось обновить статус");
        }
      }}
    >
      {Object.entries(QUIZ_LEAD_STATUS_LABELS).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}

export function DeleteQuizLeadButton({ id }: { id: string }) {
  return (
    <Button
      type="button"
      variant="outline"
      className="text-red-600"
      onClick={async () => {
        if (!confirm("Удалить заявку?")) return;
        try {
          await deleteQuizLead(id);
          toast.success("Удалено");
          window.location.href = "/admin/configurator";
        } catch {
          toast.error("Ошибка удаления");
        }
      }}
    >
      Удалить
    </Button>
  );
}
