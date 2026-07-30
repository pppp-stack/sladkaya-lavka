"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  deletePromoBanner,
  togglePromoBanner,
} from "@/actions/marketing";

export function BannerRowActions({
  id,
  isActive,
}: {
  id: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button
        type="button"
        size="sm"
        variant={isActive ? "secondary" : "accent"}
        disabled={pending}
        onClick={() =>
          start(async () => {
            await togglePromoBanner(id, !isActive);
            router.refresh();
          })
        }
      >
        {isActive ? "Выключить" : "Включить"}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={() =>
          start(async () => {
            await deletePromoBanner(id);
            router.refresh();
          })
        }
      >
        Удалить
      </Button>
    </div>
  );
}
