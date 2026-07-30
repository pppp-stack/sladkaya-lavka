"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Building2, FileText, Truck } from "lucide-react";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CtaBlock } from "@/components/shared/cta-block";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitCorporateLead } from "@/actions/leads";
import { ConfiguratorWizard } from "@/app/configurator/configurator-wizard";

const points = [
  {
    icon: Building2,
    title: "Массовые поставки",
    text: "От 10 до 1000+ одинаковых или персонализированных боксов в едином стиле.",
  },
  {
    icon: FileText,
    title: "Документы и счёт",
    text: "Работаем с юрлицами: счёт, УПД, договор. Без лишней бюрократии.",
  },
  {
    icon: Truck,
    title: "Сроки и логистика",
    text: "Планируем производство и доставку под вашу дату — по Москве и регионам.",
  },
];

export default function CorporatePage() {
  const [pending, setPending] = React.useState(false);
  const [done, setDone] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    try {
      const result = await submitCorporateLead({
        company: String(form.get("company") || ""),
        name: String(form.get("name") || ""),
        phone: String(form.get("phone") || ""),
        email: String(form.get("email") || ""),
        quantity: String(form.get("quantity") || ""),
        budget: String(form.get("budget") || ""),
        comment: String(form.get("comment") || ""),
      });
      if (result.success) {
        setDone(true);
        toast.success("Заявка отправлена");
        e.currentTarget.reset();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-20">
        <section className="max-w-3xl space-y-6">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
            B2B
          </p>
          <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
            Корпоративные сладкие подарки
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Наборы из 90-х для сотрудников, клиентов и партнёров. Единый стиль,
            прозрачный бюджет и документы для бухгалтерии.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="accent" size="lg" asChild>
              <Link href="/configurator">Подобрать подарок за 1 минуту</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="#lead">Быстрая заявка</Link>
            </Button>
          </div>
        </section>

        <section className="scroll-mt-24 space-y-6" id="configurator">
          <SectionHeading
            eyebrow="Конфигуратор"
            title="Подберём набор под вашу задачу"
            description="8 коротких вопросов — рекомендации, бюджет и коммерческое предложение."
          />
          <ConfiguratorWizard />
        </section>

        <section className="grid gap-8 sm:grid-cols-3">
          {points.map((p) => (
            <div key={p.title} className="space-y-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <p.icon className="size-5" />
              </div>
              <h2 className="font-display text-xl font-medium">{p.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {p.text}
              </p>
            </div>
          ))}
        </section>

        <section id="lead" className="scroll-mt-24 space-y-8">
          <SectionHeading
            eyebrow="Заявка"
            title="Нужно много подарков?"
            description="Опишите задачу — вернёмся со сметой и вариантами наполнения."
          />

          {done ? (
            <div className="max-w-xl space-y-4 rounded-2xl border border-border bg-card p-8">
              <p className="font-display text-2xl font-medium">Спасибо!</p>
              <p className="text-muted-foreground">
                Заявка принята. Менеджер свяжется в ближайшее рабочее время.
              </p>
              <Button variant="outline" onClick={() => setDone(false)}>
                Отправить ещё одну
              </Button>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              className="grid max-w-2xl gap-4 sm:grid-cols-2"
            >
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="company">Компания</Label>
                <Input id="company" name="company" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Контактное лицо</Label>
                <Input id="name" name="name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Телефон</Label>
                <Input id="phone" name="phone" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Количество</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  placeholder="Например, 50"
                  required
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="budget">Бюджет на набор</Label>
                <Input
                  id="budget"
                  name="budget"
                  placeholder="Например, до 1500 ₽"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="comment">Комментарий</Label>
                <Textarea id="comment" name="comment" rows={4} />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" variant="accent" size="lg" disabled={pending}>
                  {pending ? "Отправка…" : "Отправить заявку"}
                </Button>
              </div>
            </form>
          )}
        </section>

        <CtaBlock
          title="Нужна помощь с выбором?"
          description="Пройдите конфигуратор или соберите набор сами."
          primaryHref="/configurator"
          primaryLabel="Открыть конфигуратор"
          secondaryHref="/constructor"
          secondaryLabel="Конструктор"
        />
      </Container>
    </div>
  );
}
