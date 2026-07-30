"use client";

import * as React from "react";
import { useActionState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  submitLeadMagnet,
  type ActionResult,
} from "@/actions/marketing";
import { cn } from "@/lib/utils";

type LeadMagnetFormProps = {
  source: string;
  variant?: "card" | "sidebar" | "compact";
  className?: string;
};

export function LeadMagnetForm({
  source,
  variant = "card",
  className,
}: LeadMagnetFormProps) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    submitLeadMagnet,
    null,
  );

  if (state?.ok) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-accent/20 bg-accent-soft/60 p-6 text-center",
          className,
        )}
      >
        <p className="font-display text-lg font-bold text-foreground">
          Готово!
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {state.message ?? "PDF отправлен на ваш email."}
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        variant === "sidebar"
          ? "rounded-2xl border border-border bg-card p-5 shadow-sm"
          : "rounded-2xl border border-accent/15 bg-gradient-to-br from-accent-soft/80 to-white p-6 sm:p-8",
        className,
      )}
    >
      <div className="mb-5 flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-white">
          <Download className="size-5" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            Скачать бесплатно
          </p>
          <h3 className="mt-1 font-display text-xl font-bold leading-snug tracking-tight">
            10 идей корпоративных подарков, которые сотрудники действительно
            запоминают
          </h3>
        </div>
      </div>

      <form action={action} className="space-y-3">
        <input type="hidden" name="source" value={source} />
        <div className="space-y-1.5">
          <Label htmlFor={`lm-name-${source}`}>Имя</Label>
          <Input
            id={`lm-name-${source}`}
            name="name"
            required
            placeholder="Как к вам обращаться"
            className="rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`lm-email-${source}`}>Email</Label>
          <Input
            id={`lm-email-${source}`}
            name="email"
            type="email"
            required
            placeholder="work@company.ru"
            className="rounded-xl"
          />
        </div>
        {state?.error ? (
          <p className="text-sm text-red-600">{state.error}</p>
        ) : null}
        <Button
          type="submit"
          variant="accent"
          disabled={pending}
          className="w-full rounded-full font-semibold"
        >
          {pending ? "Отправляем…" : "Скачать PDF"}
        </Button>
      </form>
    </div>
  );
}
