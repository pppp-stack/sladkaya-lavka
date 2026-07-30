"use client";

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
