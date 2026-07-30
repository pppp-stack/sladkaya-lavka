"use server";

import { z } from "zod";
import { LeadType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendTelegramNotification } from "@/lib/telegram";

const contactSchema = z.object({
  name: z.string().min(2, "Укажите имя"),
  phone: z.string().min(6, "Укажите телефон"),
  email: z
    .union([z.string().email("Некорректный email"), z.literal("")])
    .optional(),
});

const quizLeadSchema = contactSchema.extend({
  forWhom: z.string().min(1),
  quantity: z.string().min(1),
  budget: z.string().min(1),
  occasion: z.string().min(1),
  comment: z.string().optional(),
  productIds: z.array(z.string()).optional(),
});

const corporateLeadSchema = z.object({
  company: z.string().min(2, "Укажите компанию"),
  name: z.string().min(2, "Укажите контактное лицо"),
  phone: z.string().min(6, "Укажите телефон"),
  email: z.string().email("Некорректный email"),
  quantity: z.string().min(1, "Укажите количество"),
  budget: z.string().optional(),
  comment: z.string().optional(),
});

const quickOrderSchema = contactSchema.extend({
  productId: z.string().min(1),
  productName: z.string().min(1),
  quantity: z.coerce.number().int().positive().default(1),
  comment: z.string().optional(),
});

export type ActionResult =
  | { success: true }
  | { success: false; error: string };

export async function submitQuizLead(
  input: z.infer<typeof quizLeadSchema>,
): Promise<ActionResult> {
  const parsed = quizLeadSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Проверьте данные",
    };
  }

  const data = parsed.data;

  try {
    await prisma.lead.create({
      data: {
        type: LeadType.QUIZ,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email?.trim() || null,
        payload: {
          forWhom: data.forWhom,
          quantity: data.quantity,
          budget: data.budget,
          occasion: data.occasion,
          comment: data.comment ?? null,
          productIds: data.productIds ?? [],
        },
      },
    });

    await sendTelegramNotification(
      `<b>Лид: квиз</b>\n` +
        `${data.name} · ${data.phone}\n` +
        `Для кого: ${data.forWhom}\n` +
        `Кол-во: ${data.quantity}\n` +
        `Бюджет: ${data.budget}\n` +
        `Повод: ${data.occasion}` +
        (data.comment ? `\n${data.comment}` : ""),
    );

    return { success: true };
  } catch (err) {
    console.error("[submitQuizLead]", err);
    return { success: false, error: "Не удалось отправить заявку" };
  }
}

export async function submitCorporateLead(
  input: z.infer<typeof corporateLeadSchema>,
): Promise<ActionResult> {
  const parsed = corporateLeadSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Проверьте данные",
    };
  }

  const data = parsed.data;

  try {
    await prisma.lead.create({
      data: {
        type: LeadType.CORPORATE,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim().toLowerCase(),
        company: data.company.trim(),
        payload: {
          quantity: data.quantity,
          budget: data.budget ?? null,
          comment: data.comment ?? null,
        },
      },
    });

    await sendTelegramNotification(
      `<b>Лид: корпоративный</b>\n` +
        `${data.company}\n` +
        `${data.name} · ${data.phone} · ${data.email}\n` +
        `Кол-во: ${data.quantity}` +
        (data.budget ? `\nБюджет: ${data.budget}` : "") +
        (data.comment ? `\n${data.comment}` : ""),
    );

    return { success: true };
  } catch (err) {
    console.error("[submitCorporateLead]", err);
    return { success: false, error: "Не удалось отправить заявку" };
  }
}

export async function submitQuickOrderLead(
  input: z.infer<typeof quickOrderSchema>,
): Promise<ActionResult> {
  const parsed = quickOrderSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Проверьте данные",
    };
  }

  const data = parsed.data;

  try {
    await prisma.lead.create({
      data: {
        type: LeadType.QUICK_ORDER,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email?.trim() || null,
        payload: {
          productId: data.productId,
          productName: data.productName,
          quantity: data.quantity,
          comment: data.comment ?? null,
        },
      },
    });

    await sendTelegramNotification(
      `<b>Быстрый заказ</b>\n` +
        `${data.productName} × ${data.quantity}\n` +
        `${data.name} · ${data.phone}` +
        (data.email ? ` · ${data.email}` : "") +
        (data.comment ? `\n${data.comment}` : ""),
    );

    return { success: true };
  } catch (err) {
    console.error("[submitQuickOrderLead]", err);
    return { success: false, error: "Не удалось отправить заявку" };
  }
}
