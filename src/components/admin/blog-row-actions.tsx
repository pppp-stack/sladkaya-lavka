"use client";

import { useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteBlogPost, toggleBlogPublished } from "@/actions/admin";

type Props = { id: string; published: boolean };

export function BlogRowActions({ id, published }: Props) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={`/admin/blog/${id}/edit`}>Изменить</Link>
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={pending}
        onClick={() => {
          startTransition(async () => {
            try {
              await toggleBlogPublished(id);
              toast.success(published ? "Снят с публикации" : "Опубликован");
            } catch {
              toast.error("Не удалось изменить статус");
            }
          });
        }}
      >
        {published ? "Снять" : "Опубликовать"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={pending}
        className="text-accent hover:text-accent"
        onClick={() => {
          if (!confirm("Удалить пост?")) return;
          startTransition(async () => {
            try {
              await deleteBlogPost(id);
              toast.success("Пост удалён");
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
