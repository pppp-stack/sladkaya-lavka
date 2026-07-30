"use client";

import * as React from "react";
import { toast } from "sonner";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProductGrid } from "@/components/products/product-grid";
import type { ProductCardData } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitQuizLead } from "@/actions/leads";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    key: "forWhom",
    title: "Для кого набор?",
    options: [
      { value: "сотрудники", label: "Сотрудники", filter: { corporate: true } },
      { value: "клиенты", label: "Клиенты / партнёры", filter: { corporate: true } },
      { value: "дети", label: "Дети", filter: { kids: true } },
      { value: "друзья", label: "Друзья и близкие", filter: {} },
    ],
  },
  {
    key: "quantity",
    title: "Сколько наборов нужно?",
    options: [
      { value: "1-5", label: "1–5", filter: {} },
      { value: "6-20", label: "6–20", filter: { corporate: true } },
      { value: "21-50", label: "21–50", filter: { corporate: true } },
      { value: "50+", label: "Больше 50", filter: { corporate: true } },
    ],
  },
  {
    key: "budget",
    title: "Какой бюджет на один набор?",
    options: [
      { value: "до 1000", label: "До 1 000 ₽", max: 1000 },
      { value: "1000-2500", label: "1 000–2 500 ₽", min: 1000, max: 2500 },
      { value: "2500-4000", label: "2 500–4 000 ₽", min: 2500, max: 4000 },
      { value: "от 4000", label: "От 4 000 ₽", min: 4000 },
    ],
  },
  {
    key: "occasion",
    title: "Какой повод?",
    options: [
      { value: "новый год", label: "Новый год", tags: ["новый год", "новогодний"] },
      { value: "23 февраля", label: "23 февраля", tags: ["23 февраля"] },
      { value: "8 марта", label: "8 марта", tags: ["8 марта"] },
      { value: "выпускной", label: "Выпускной", tags: ["выпускной"] },
      { value: "без повода", label: "Без повода / другой", tags: [] },
    ],
  },
] as const;

type Answers = {
  forWhom: string;
  quantity: string;
  budget: string;
  occasion: string;
};

type QuizClientProps = {
  products: ProductCardData[];
  allProducts: Product[];
};

export function QuizClient({ allProducts }: QuizClientProps) {
  const [step, setStep] = React.useState(0);
  const [answers, setAnswers] = React.useState<Answers>({
    forWhom: "",
    quantity: "",
    budget: "",
    occasion: "",
  });
  const [showLead, setShowLead] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  const recommended = React.useMemo(() => {
    let list = allProducts.filter((p) => !p.isHidden);

    if (answers.forWhom === "дети") {
      list = list.filter((p) => p.isKids);
    } else if (
      answers.forWhom === "сотрудники" ||
      answers.forWhom === "клиенты" ||
      answers.quantity === "6-20" ||
      answers.quantity === "21-50" ||
      answers.quantity === "50+"
    ) {
      const corporate = list.filter((p) => p.isCorporate);
      if (corporate.length) list = corporate;
    }

    const budgetOpt = STEPS[2].options.find((o) => o.value === answers.budget);
    if (budgetOpt) {
      if ("min" in budgetOpt && budgetOpt.min != null) {
        list = list.filter((p) => p.price >= (budgetOpt.min as number));
      }
      if ("max" in budgetOpt && budgetOpt.max != null) {
        list = list.filter((p) => p.price <= (budgetOpt.max as number));
      }
    }

    const occasionOpt = STEPS[3].options.find(
      (o) => o.value === answers.occasion,
    );
    if (occasionOpt && "tags" in occasionOpt && occasionOpt.tags.length) {
      const tagged = list.filter((p) =>
        p.tags.some((t) =>
          occasionOpt.tags.some((tag) =>
            t.toLowerCase().includes(tag.toLowerCase()),
          ),
        ),
      );
      if (tagged.length) list = tagged;
    }

    return list.slice(0, 8).map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      price: p.price,
      image: p.images[0] || "/images/placeholder.svg",
      badge: p.isPopular ? "Хит" : p.isNew ? "Новинка" : null,
    }));
  }, [allProducts, answers]);

  const current = STEPS[step];
  const currentAnswer = answers[current.key as keyof Answers];

  const selectOption = (value: string) => {
    setAnswers((a) => ({ ...a, [current.key]: value }));
  };

  const next = () => {
    if (!currentAnswer) {
      toast.error("Выберите вариант");
      return;
    }
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      setShowLead(true);
    }
  };

  const handleLead = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    try {
      const result = await submitQuizLead({
        name: String(form.get("name") || ""),
        phone: String(form.get("phone") || ""),
        email: String(form.get("email") || ""),
        forWhom: answers.forWhom,
        quantity: answers.quantity,
        budget: answers.budget,
        occasion: answers.occasion,
        comment: String(form.get("comment") || ""),
        productIds: recommended.map((p) => p.id),
      });
      if (result.success) {
        toast.success("Спасибо! Мы подберём варианты и свяжемся с вами.");
        setShowLead(false);
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="Квиз"
          title="Подберём идеальный набор"
          description="Четыре коротких вопроса — и рекомендации под ваш сценарий."
        />

        {!showLead ? (
          <div className="mx-auto max-w-2xl space-y-8">
            <div className="flex gap-2">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-colors",
                    i <= step ? "bg-accent" : "bg-muted",
                  )}
                />
              ))}
            </div>

            <div className="space-y-6">
              <h2 className="font-display text-2xl font-medium tracking-tight sm:text-3xl">
                {current.title}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {current.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => selectOption(opt.value)}
                    className={cn(
                      "rounded-xl border px-5 py-4 text-left text-sm transition-colors",
                      currentAnswer === opt.value
                        ? "border-accent bg-accent/5 text-foreground"
                        : "border-border hover:border-foreground/20",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-between gap-3">
              <Button
                type="button"
                variant="ghost"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                Назад
              </Button>
              <Button type="button" variant="accent" onClick={next}>
                {step === STEPS.length - 1 ? "Показать подборку" : "Далее"}
              </Button>
            </div>

            {step === STEPS.length - 1 && currentAnswer && (
              <div className="space-y-6 border-t border-border pt-10">
                <SectionHeading
                  title="Рекомендуем"
                  description="На основе ответов подобрали подходящие наборы."
                />
                <ProductGrid
                  products={recommended}
                  emptyMessage="Не нашли точного совпадения — оставьте заявку, подберём вручную."
                />
              </div>
            )}
          </div>
        ) : (
          <div className="mx-auto max-w-lg space-y-8">
            <SectionHeading
              title="Оставьте контакты"
              description="Пришлём точную смету и варианты наполнения."
            />
            <ProductGrid products={recommended.slice(0, 4)} />
            <form onSubmit={handleLead} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Имя</Label>
                <Input id="name" name="name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Телефон</Label>
                <Input id="phone" name="phone" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="comment">Комментарий</Label>
                <Textarea id="comment" name="comment" rows={3} />
              </div>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowLead(false)}
                >
                  Назад
                </Button>
                <Button type="submit" variant="accent" disabled={pending}>
                  {pending ? "Отправка…" : "Отправить заявку"}
                </Button>
              </div>
            </form>
          </div>
        )}
      </Container>
    </div>
  );
}
