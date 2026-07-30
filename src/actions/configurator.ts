"use server";

import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  budgetRange,
  estimateHeadcount,
  occasionTags,
  type ConfiguratorAnswers,
} from "@/lib/configurator";
import {
  formatConfiguratorTelegram,
  sendTelegramNotification,
} from "@/lib/telegram";
import { sendConfiguratorLeadEmail } from "@/lib/email";
import { productToCard } from "@/lib/product-card";
import type { ProductCardData } from "@/components/products/product-card";

const answersSchema = z.object({
  recipientType: z.string().min(1),
  occasion: z.string().min(1),
  employeeCount: z.string().min(1),
  budget: z.string().min(1),
  needLogo: z.string().min(1),
  needCard: z.string().min(1),
  needDelivery: z.string().min(1),
  deadline: z.string().min(1),
});

const leadSchema = answersSchema.extend({
  name: z.string().min(2, "Укажите имя"),
  phone: z.string().min(6, "Укажите телефон"),
  company: z.string().min(2, "Укажите компанию"),
  email: z.string().email("Некорректный email"),
  sessionId: z.string().optional(),
  recommendedProductIds: z.array(z.string()).optional(),
  estimatedBudgetMin: z.number().optional(),
  estimatedBudgetMax: z.number().optional(),
});

export type ActionResult =
  | { success: true; id?: string }
  | { success: false; error: string };

export async function trackConfiguratorEvent(input: {
  type: "start" | "complete" | "lead";
  sessionId?: string;
  step?: number;
  meta?: Record<string, unknown>;
}): Promise<void> {
  try {
    await prisma.quizAnalyticsEvent.create({
      data: {
        type: input.type,
        sessionId: input.sessionId ?? null,
        step: input.step ?? null,
        meta: (input.meta as Prisma.InputJsonValue) ?? undefined,
      },
    });
  } catch (err) {
    console.error("[trackConfiguratorEvent]", err);
  }
}

export async function getConfiguratorRecommendations(
  answers: ConfiguratorAnswers,
): Promise<{
  products: ProductCardData[];
  estimatedBudgetMin: number;
  estimatedBudgetMax: number;
  perGiftMin: number;
  perGiftMax: number;
  headcount: number;
}> {
  const range = budgetRange(answers.budget);
  const tags = occasionTags(answers.occasion);
  const kids =
    answers.recipientType === "Детям сотрудников" ||
    answers.occasion === "Детский праздник";
  const corporate =
    answers.recipientType === "Сотрудникам" ||
    answers.recipientType === "Клиентам" ||
    answers.recipientType === "Партнерам";

  const products = await prisma.product.findMany({
    where: {
      isHidden: false,
      price: {
        gte: Math.max(0, range.min),
        ...(range.max < 100000 ? { lte: range.max } : {}),
      },
      ...(kids ? { isKids: true } : {}),
      ...(corporate && !kids
        ? { OR: [{ isCorporate: true }, { isPopular: true }] }
        : {}),
      ...(tags.length
        ? { OR: tags.map((tag) => ({ tags: { has: tag } })) }
        : {}),
    },
    orderBy: [{ isPopular: "desc" }, { price: "asc" }],
    take: 6,
  });

  let list = products;
  if (list.length < 3) {
    list = await prisma.product.findMany({
      where: {
        isHidden: false,
        price: {
          gte: Math.max(0, range.min - 200),
          ...(range.max < 100000 ? { lte: range.max + 500 } : {}),
        },
      },
      orderBy: [{ isPopular: "desc" }, { price: "asc" }],
      take: 6,
    });
  }

  const headcount = estimateHeadcount(answers.employeeCount);
  const perGiftMin = list.length
    ? Math.min(...list.map((p) => p.price))
    : range.min || 500;
  const perGiftMax = list.length
    ? Math.max(...list.map((p) => p.price))
    : range.max === 100000
      ? 3000
      : range.max;

  return {
    products: list.map(productToCard),
    estimatedBudgetMin: perGiftMin * headcount,
    estimatedBudgetMax: perGiftMax * headcount,
    perGiftMin,
    perGiftMax,
    headcount,
  };
}

export async function submitConfiguratorLead(
  input: z.infer<typeof leadSchema>,
): Promise<ActionResult> {
  const parsed = leadSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Проверьте данные",
    };
  }

  const data = parsed.data;

  try {
    const lead = await prisma.quizLead.create({
      data: {
        name: data.name.trim(),
        phone: data.phone.trim(),
        company: data.company.trim(),
        email: data.email.trim().toLowerCase(),
        recipientType: data.recipientType,
        occasion: data.occasion,
        employeeCount: data.employeeCount,
        budget: data.budget,
        needLogo: data.needLogo,
        needCard: data.needCard,
        needDelivery: data.needDelivery,
        deadline: data.deadline,
        recommendedProductIds: data.recommendedProductIds ?? [],
        estimatedBudgetMin: data.estimatedBudgetMin ?? null,
        estimatedBudgetMax: data.estimatedBudgetMax ?? null,
        sessionId: data.sessionId ?? null,
      },
    });

    await trackConfiguratorEvent({
      type: "lead",
      sessionId: data.sessionId,
      meta: { leadId: lead.id },
    });

    // Notifications must not block / lose the saved lead
    try {
      await sendTelegramNotification(
        formatConfiguratorTelegram({
          recipientType: data.recipientType,
          occasion: data.occasion,
          employeeCount: data.employeeCount,
          budget: data.budget,
          needLogo: data.needLogo,
          needCard: data.needCard,
          needDelivery: data.needDelivery,
          deadline: data.deadline,
          name: data.name,
          company: data.company,
          phone: data.phone,
          email: data.email,
        }),
      );
    } catch (err) {
      console.error("[submitConfiguratorLead] telegram", err);
    }

    try {
      await sendConfiguratorLeadEmail({
        name: data.name,
        phone: data.phone,
        company: data.company,
        email: data.email,
        recipientType: data.recipientType,
        occasion: data.occasion,
        employeeCount: data.employeeCount,
        budget: data.budget,
        needLogo: data.needLogo,
        needCard: data.needCard,
        needDelivery: data.needDelivery,
        deadline: data.deadline,
      });
    } catch (err) {
      console.error("[submitConfiguratorLead] email", err);
    }

    return { success: true, id: lead.id };
  } catch (err) {
    console.error("[submitConfiguratorLead]", err);
    return { success: false, error: "Не удалось отправить заявку" };
  }
}
