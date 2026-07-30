import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createPromoBanner, updatePromoBanner } from "@/actions/marketing";
import { BannerRowActions } from "@/components/admin/banner-row-actions";

function toLocalInput(d: Date | null | undefined) {
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default async function AdminBannersPage() {
  const banners = await prisma.promoBanner.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight">
          Акционные плашки
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Верхняя полоса над шапкой сайта. Одновременно активна одна плашка.
        </p>
      </div>

      <form
        action={async (fd) => {
          "use server";
          await createPromoBanner(fd);
        }}
        className="space-y-4 rounded-xl border border-border bg-card p-5"
      >
        <h2 className="font-medium">Создать плашку</h2>
        <div className="space-y-1.5">
          <Label htmlFor="text">Текст</Label>
          <Textarea
            id="text"
            name="text"
            required
            rows={2}
            placeholder="🎄 Принимаем новогодние заказы до 15 декабря"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="publishAt">Публикация с</Label>
            <Input id="publishAt" name="publishAt" type="datetime-local" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="endsAt">Дата окончания</Label>
            <Input id="endsAt" name="endsAt" type="datetime-local" />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" className="size-4 rounded" />
          Включить сразу
        </label>
        <Button type="submit" variant="accent">
          Создать
        </Button>
      </form>

      <div className="space-y-4">
        {banners.length === 0 ? (
          <p className="text-sm text-muted-foreground">Плашек пока нет.</p>
        ) : (
          banners.map((banner) => (
            <div
              key={banner.id}
              className="space-y-4 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Badge variant={banner.isActive ? "accent" : "secondary"}>
                    {banner.isActive ? "Активна" : "Выключена"}
                  </Badge>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Обновлено {formatDate(banner.updatedAt, "d MMM yyyy, HH:mm")}
                  </p>
                </div>
                <BannerRowActions id={banner.id} isActive={banner.isActive} />
              </div>

              <form
                action={async (fd) => {
                  "use server";
                  await updatePromoBanner(banner.id, fd);
                }}
                className="space-y-3"
              >
                <Textarea name="text" defaultValue={banner.text} rows={2} required />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Публикация с</Label>
                    <Input
                      name="publishAt"
                      type="datetime-local"
                      defaultValue={toLocalInput(banner.publishAt)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Дата окончания</Label>
                    <Input
                      name="endsAt"
                      type="datetime-local"
                      defaultValue={toLocalInput(banner.endsAt)}
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="isActive"
                    defaultChecked={banner.isActive}
                    className="size-4 rounded"
                  />
                  Отображать на сайте
                </label>
                <Button type="submit" size="sm">
                  Сохранить
                </Button>
              </form>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
