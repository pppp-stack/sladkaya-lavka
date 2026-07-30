"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Briefcase,
  Building2,
  Check,
  Flower2,
  Gift,
  GraduationCap,
  Handshake,
  Loader2,
  PartyPopper,
  Shield,
  Sparkles,
  TreePine,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  CONFIGURATOR_STEPS,
  type ConfiguratorAnswers,
} from "@/lib/configurator";
import {
  getConfiguratorRecommendations,
  submitConfiguratorLead,
  trackConfiguratorEvent,
} from "@/actions/configurator";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  users: Users,
  handshake: Handshake,
  briefcase: Briefcase,
  baby: Baby,
  sparkles: Sparkles,
  tree: TreePine,
  shield: Shield,
  flower: Flower2,
  graduation: GraduationCap,
  building: Building2,
  party: PartyPopper,
};

const MATCHING_LINES = [
  "Смотрим подходящие наборы…",
  "Сверяем бюджет и количество…",
  "Учитываем повод и брендирование…",
  "Почти готово…",
];

const emptyAnswers: ConfiguratorAnswers = {
  recipientType: "",
  occasion: "",
  employeeCount: "",
  budget: "",
  needLogo: "",
  needCard: "",
  needDelivery: "",
  deadline: "",
};

type Phase = "steps" | "matching" | "results" | "success";

type Props = {
  compact?: boolean;
  className?: string;
};

function newSessionId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `s-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function ConfiguratorWizard({ compact = false, className }: Props) {
  const reduce = useReducedMotion();
  const [sessionId] = React.useState(newSessionId);
  const [step, setStep] = React.useState(0);
  const [phase, setPhase] = React.useState<Phase>("steps");
  const [answers, setAnswers] = React.useState<ConfiguratorAnswers>(emptyAnswers);
  const [productIds, setProductIds] = React.useState<string[]>([]);
  const [estimate, setEstimate] = React.useState({ min: 0, max: 0 });
  const [matchingLine, setMatchingLine] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);
  const [form, setForm] = React.useState({
    name: "",
    phone: "",
    company: "",
    email: "",
  });

  const totalSteps = CONFIGURATOR_STEPS.length;
  const current = CONFIGURATOR_STEPS[step];
  const progress =
    phase === "matching"
      ? 92
      : phase === "results" || phase === "success"
        ? 100
        : ((step + 1) / (totalSteps + 1)) * 100;
  const canNext = Boolean(answers[current.id]);

  React.useEffect(() => {
    void trackConfiguratorEvent({ type: "start", sessionId, step: 0 });
  }, [sessionId]);

  React.useEffect(() => {
    if (phase !== "matching") return;
    const id = window.setInterval(() => {
      setMatchingLine((i) => (i + 1) % MATCHING_LINES.length);
    }, 750);
    return () => window.clearInterval(id);
  }, [phase]);

  const selectOption = (value: string) => {
    setAnswers((prev) => ({ ...prev, [current.id]: value }));
  };

  const goNext = async () => {
    if (!canNext) return;
    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
      return;
    }

    setPhase("matching");
    setMatchingLine(0);

    try {
      const [, recs] = await Promise.all([
        sleep(reduce ? 400 : 3000),
        getConfiguratorRecommendations(answers).catch(() => null),
      ]);

      if (recs) {
        setProductIds(recs.products.map((p) => p.id));
        setEstimate({
          min: recs.estimatedBudgetMin,
          max: recs.estimatedBudgetMax,
        });
      }

      await trackConfiguratorEvent({
        type: "complete",
        sessionId,
        step: totalSteps,
        meta: answers,
      });
      setPhase("results");
    } catch {
      toast.error("Не удалось завершить подбор");
      setPhase("steps");
    }
  };

  const goBack = () => {
    if (phase === "results") {
      setPhase("steps");
      setStep(totalSteps - 1);
      return;
    }
    if (step > 0) setStep((s) => s - 1);
  };

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await submitConfiguratorLead({
      ...answers,
      ...form,
      sessionId,
      recommendedProductIds: productIds,
      estimatedBudgetMin: estimate.min || undefined,
      estimatedBudgetMax: estimate.max || undefined,
    });
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }
    setPhase("success");
    toast.success("Заявка отправлена");
  };

  if (phase === "success") {
    return (
      <div
        className={cn(
          "rounded-[2rem] border border-border bg-white p-8 text-center sm:p-12",
          className,
        )}
      >
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent-soft text-accent">
          <Check className="size-8" />
        </div>
        <h2 className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Заявка принята
        </h2>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Мы расскажем о подобранных наборах и свяжемся с вами в ближайшее
          время.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild variant="accent" className="rounded-full font-extrabold">
            <Link href="/catalog">Смотреть каталог</Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-full font-bold"
            onClick={() => {
              setPhase("steps");
              setStep(0);
              setAnswers(emptyAnswers);
              setForm({ name: "", phone: "", company: "", email: "" });
            }}
          >
            Пройти ещё раз
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[2rem] border border-border bg-white shadow-[0_20px_60px_rgba(255,77,141,0.08)]",
        compact ? "p-5 sm:p-7" : "p-6 sm:p-10",
        className,
      )}
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
            Конфигуратор
          </p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            {phase === "steps" && `Шаг ${step + 1} из ${totalSteps}`}
            {phase === "matching" && "Подбираем варианты"}
            {phase === "results" && "Готово"}
          </p>
        </div>
        <Gift className="size-6 text-accent" />
      </div>

      <div className="mb-8 h-2 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full bg-accent"
          animate={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
          transition={{ duration: 0.35 }}
        />
      </div>

      <AnimatePresence mode="wait">
        {phase === "matching" ? (
          <motion.div
            key="matching"
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            className="flex min-h-[280px] flex-col items-center justify-center py-10 text-center"
          >
            <div className="relative flex size-24 items-center justify-center">
              <motion.span
                className="absolute inset-0 rounded-full border-2 border-accent/20"
                animate={reduce ? undefined : { scale: [1, 1.25, 1], opacity: [0.5, 0.15, 0.5] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.span
                className="absolute inset-2 rounded-full border-2 border-accent/30"
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
                style={{
                  borderTopColor: "var(--accent)",
                  borderRightColor: "transparent",
                }}
              />
              <Sparkles className="relative size-8 text-accent" />
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={matchingLine}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-8 text-lg font-extrabold tracking-tight sm:text-xl"
              >
                {MATCHING_LINES[matchingLine]}
              </motion.p>
            </AnimatePresence>
            <p className="mt-2 text-sm font-medium text-muted-foreground">
              Анализируем ваши ответы
            </p>
          </motion.div>
        ) : phase === "steps" ? (
          <motion.div
            key={`step-${step}`}
            initial={reduce ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: -24 }}
            transition={{ duration: 0.28 }}
            className="space-y-6"
          >
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {current.question}
              </h2>
              {current.hint && (
                <p className="mt-2 text-sm font-medium text-muted-foreground">
                  {current.hint}
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {current.options.map((option) => {
                const active = answers[current.id] === option.value;
                const Icon = option.icon ? ICONS[option.icon] : undefined;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => selectOption(option.value)}
                    className={cn(
                      "group flex min-h-[72px] items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left transition-all",
                      active
                        ? "border-accent bg-accent-soft shadow-sm"
                        : "border-border bg-white hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md",
                    )}
                  >
                    {Icon && (
                      <span
                        className={cn(
                          "flex size-11 shrink-0 items-center justify-center rounded-xl",
                          active
                            ? "bg-accent text-white"
                            : "bg-muted text-foreground",
                        )}
                      >
                        <Icon className="size-5" />
                      </span>
                    )}
                    <span className="text-base font-extrabold leading-snug">
                      {option.label}
                    </span>
                    {active && (
                      <Check className="ml-auto size-5 shrink-0 text-accent" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="ghost"
                className="rounded-full font-bold"
                onClick={goBack}
                disabled={step === 0}
              >
                <ArrowLeft className="size-4" />
                Назад
              </Button>
              <Button
                type="button"
                variant="accent"
                className="rounded-full px-6 font-extrabold"
                onClick={() => void goNext()}
                disabled={!canNext}
              >
                {step === totalSteps - 1 ? (
                  <>
                    Подобрать наборы
                    <ArrowRight className="size-4" />
                  </>
                ) : (
                  <>
                    Далее
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="rounded-[1.5rem] bg-accent-soft/60 p-6 text-center sm:p-8">
              <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-accent text-white">
                <Check className="size-7" />
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Мы уже подобрали для вас подходящие наборы
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-base font-medium leading-relaxed text-muted-foreground">
                Оставьте ваши данные — и мы расскажем о них, подскажем бюджет и
                подготовим коммерческое предложение.
              </p>
            </div>

            <div className="rounded-[1.5rem] border border-border bg-muted/40 p-6 sm:p-8">
              <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Получить коммерческое предложение
              </h3>
              <p className="mt-2 text-sm font-medium text-muted-foreground">
                Оставьте контакты, и мы свяжемся с вами.
              </p>

              <form
                onSubmit={submitLead}
                className="mt-6 grid gap-4 sm:grid-cols-2"
              >
                <div className="space-y-2">
                  <Label htmlFor="cfg-name">Имя *</Label>
                  <Input
                    id="cfg-name"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cfg-phone">Телефон *</Label>
                  <Input
                    id="cfg-phone"
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, phone: e.target.value }))
                    }
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cfg-company">Компания *</Label>
                  <Input
                    id="cfg-company"
                    required
                    value={form.company}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, company: e.target.value }))
                    }
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cfg-email">Email *</Label>
                  <Input
                    id="cfg-email"
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                  <Button
                    type="button"
                    variant="ghost"
                    className="rounded-full font-bold"
                    onClick={goBack}
                  >
                    <ArrowLeft className="size-4" />
                    Назад
                  </Button>
                  <Button
                    type="submit"
                    variant="accent"
                    size="lg"
                    className="rounded-full font-extrabold"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Отправка…
                      </>
                    ) : (
                      "Получить коммерческое предложение"
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
