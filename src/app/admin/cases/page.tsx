import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { deleteClientCase, upsertClientCase } from "@/actions/marketing";

export default async function AdminCasesPage() {
  const cases = await prisma.clientCase.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Кейсы
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Публичные истории заказов на странице{" "}
            <Link href="/cases" className="text-accent hover:underline">
              /cases
            </Link>
          </p>
        </div>
      </div>

      <form
        action={async (fd) => {
          "use server";
          await upsertClientCase(null, fd);
        }}
        className="grid gap-3 rounded-xl border border-border bg-card p-5 md:grid-cols-2"
      >
        <h2 className="md:col-span-2 font-medium">Новый кейс</h2>
        <div className="space-y-1.5">
          <Label>Компания</Label>
          <Input name="companyName" required placeholder='ООО «Ромашка»' />
        </div>
        <div className="space-y-1.5">
          <Label>Slug</Label>
          <Input name="slug" required placeholder="romashka-ny" />
        </div>
        <div className="space-y-1.5">
          <Label>Количество подарков</Label>
          <Input name="giftCount" type="number" min={1} required defaultValue={100} />
        </div>
        <div className="space-y-1.5">
          <Label>Повод</Label>
          <Input name="occasion" required placeholder="Новый год" />
        </div>
        <div className="space-y-1.5">
          <Label>Срок</Label>
          <Input name="deadlineLabel" required placeholder="5 дней" />
        </div>
        <div className="space-y-1.5">
          <Label>Логотип (URL)</Label>
          <Input name="logoUrl" placeholder="/images/placeholder.svg" />
        </div>
        <div className="md:col-span-2 space-y-1.5">
          <Label>Задача</Label>
          <Textarea name="task" required rows={2} />
        </div>
        <div className="md:col-span-2 space-y-1.5">
          <Label>Решение</Label>
          <Textarea name="solution" required rows={2} />
        </div>
        <div className="md:col-span-2 space-y-1.5">
          <Label>Результат</Label>
          <Textarea name="result" required rows={2} />
        </div>
        <div className="md:col-span-2 space-y-1.5">
          <Label>Фото (по одному URL на строку)</Label>
          <Textarea
            name="photos"
            rows={3}
            placeholder={"/images/hero-gift.jpg\n/images/hero-corporate.jpg"}
          />
        </div>
        <div className="md:col-span-2 flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="showLogo" defaultChecked className="size-4" />
            Показывать логотип
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPublished" defaultChecked className="size-4" />
            Опубликован
          </label>
        </div>
        <div className="md:col-span-2">
          <Button type="submit" variant="accent">
            Добавить кейс
          </Button>
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Компания</th>
              <th className="px-4 py-3">Подарки</th>
              <th className="px-4 py-3">Статус</th>
              <th className="px-4 py-3 text-right">Действие</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {cases.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3">
                  <p className="font-medium">{c.companyName}</p>
                  <p className="text-xs text-muted-foreground">{c.occasion}</p>
                </td>
                <td className="px-4 py-3">{c.giftCount}</td>
                <td className="px-4 py-3">
                  <Badge variant={c.isPublished ? "accent" : "secondary"}>
                    {c.isPublished ? "Опубликован" : "Черновик"}
                  </Badge>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDate(c.updatedAt, "d MMM yyyy")}
                  </p>
                </td>
                <td className="px-4 py-3 text-right">
                  <form
                    action={async () => {
                      "use server";
                      await deleteClientCase(c.id);
                    }}
                  >
                    <Button type="submit" size="sm" variant="ghost">
                      Удалить
                    </Button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
