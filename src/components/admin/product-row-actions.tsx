"use client";

import { useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteProduct, toggleProductHidden } from "@/actions/admin";

type Props = {
  id: string;
  isHidden: boolean;
};

export function ProductRowActions({ id, isHidden }: Props) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={`/admin/products/${id}/edit`}>Изменить</Link>
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={pending}
        onClick={() => {
          startTransition(async () => {
            try {
              await toggleProductHidden(id);
              toast.success(isHidden ? "Товар показан" : "Товар скрыт");
            } catch {
              toast.error("Не удалось изменить видимость");
            }
          });
        }}
      >
        {isHidden ? "Показать" : "Скрыть"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={pending}
        className="text-accent hover:text-accent"
        onClick={() => {
          if (!confirm("Удалить товар?")) return;
          startTransition(async () => {
            try {
              await deleteProduct(id);
              toast.success("Товар удалён");
            } catch {
              toast.error("Не удалось удалить");
            }
          });
        }}
      >
        Удалить
      </Button>
    </div>
  );
}