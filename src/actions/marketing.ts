"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import {
  sendLeadMagnetAdminEmail,
  sendLeadMagnetToUser,
} from "@/lib/email";
import { sendTelegramNotification } from "@/lib/telegram";
import {
  buildLeadMagnetPdf,
  LEAD_MAGNET_PDF_NAME,
} from "@/lib/lead-magnet-pdf";

const leadMagnetSchema = z.object({
  name: z.string().trim().min(2, "Укажите имя"),
  email: z.string().trim().email("Некорректный email"),
  source: z.string().trim().min(1).max(120),
});

export type ActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
};

export async function submitLeadMagnet(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = leadMagnetSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    source: formData.get("source") || "blog",
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ошибка" };
  }

  const { name, email, source } = parsed.data;
  const pdfName = LEAD_MAGNET_PDF_NAME;

  await prisma.leadMagnetDownload.create({
    data: { name, email, source, pdfName },
  });

  const pdf = await buildLeadMagnetPdf();

  await Promise.allSettled([
    sendLeadMagnetToUser({ name, email, pdf, pdfName }),
    sendLeadMagnetAdminEmail({ name, email, source }),
    sendTelegramNotification(
      [
        "📥 <b>Лид-магнит: скачивание PDF</b>",
        "",
        `Имя: ${name}`,
        `Email: ${email}`,
        `Источник: ${source}`,
      ].join("\n"),
    ),
  ]);

  return { ok: true, message: "PDF отправлен на ваш email" };
}

const bannerSchema = z.object({
  text: z.string().trim().min(3).max(280),
  isActive: z.boolean().optional(),
  publishAt: z.string().optional().nullable(),
  endsAt: z.string().optional().nullable(),
});

function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function createPromoBanner(
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = bannerSchema.safeParse({
    text: formData.get("text"),
    isActive: formData.get("isActive") === "on",
    publishAt: formData.get("publishAt") || null,
    endsAt: formData.get("endsAt") || null,
  });
  if (!parsed.success) {
    return { ok: false, error: "Проверьте поля плашки" };
  }

  const data = {
    text: parsed.data.text,
    isActive: parsed.data.isActive ?? false,
    publishAt: parseDate(parsed.data.publishAt),
    endsAt: parseDate(parsed.data.endsAt),
  };

  if (data.isActive) {
    await prisma.promoBanner.updateMany({ data: { isActive: false } });
  }

  await prisma.promoBanner.create({ data });
  revalidatePath("/");
  revalidatePath("/admin/banners");
  return { ok: true };
}

export async function updatePromoBanner(
  id: string,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = bannerSchema.safeParse({
    text: formData.get("text"),
    isActive: formData.get("isActive") === "on",
    publishAt: formData.get("publishAt") || null,
    endsAt: formData.get("endsAt") || null,
  });
  if (!parsed.success) {
    return { ok: false, error: "Проверьте поля плашки" };
  }

  const data = {
    text: parsed.data.text,
    isActive: parsed.data.isActive ?? false,
    publishAt: parseDate(parsed.data.publishAt),
    endsAt: parseDate(parsed.data.endsAt),
  };

  if (data.isActive) {
    await prisma.promoBanner.updateMany({
      where: { id: { not: id } },
      data: { isActive: false },
    });
  }

  await prisma.promoBanner.update({ where: { id }, data });
  revalidatePath("/");
  revalidatePath("/admin/banners");
  return { ok: true };
}

export async function togglePromoBanner(
  id: string,
  isActive: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  if (isActive) {
    await prisma.promoBanner.updateMany({
      where: { id: { not: id } },
      data: { isActive: false },
    });
  }
  await prisma.promoBanner.update({ where: { id }, data: { isActive } });
  revalidatePath("/");
  revalidatePath("/admin/banners");
  return { ok: true };
}

export async function deletePromoBanner(id: string): Promise<ActionResult> {
  await requireAdmin();
  await prisma.promoBanner.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/banners");
  return { ok: true };
}

const caseSchema = z.object({
  companyName: z.string().trim().min(2),
  slug: z.string().trim().min(2),
  giftCount: z.coerce.number().int().positive(),
  occasion: z.string().trim().min(2),
  deadlineLabel: z.string().trim().min(1),
  task: z.string().trim().min(10),
  solution: z.string().trim().min(10),
  result: z.string().trim().min(5),
  logoUrl: z.string().optional().nullable(),
  showLogo: z.boolean().optional(),
  photos: z.string().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
});

export async function upsertClientCase(
  id: string | null,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = caseSchema.safeParse({
    companyName: formData.get("companyName"),
    slug: formData.get("slug"),
    giftCount: formData.get("giftCount"),
    occasion: formData.get("occasion"),
    deadlineLabel: formData.get("deadlineLabel"),
    task: formData.get("task"),
    solution: formData.get("solution"),
    result: formData.get("result"),
    logoUrl: formData.get("logoUrl") || null,
    showLogo: formData.get("showLogo") === "on",
    photos: formData.get("photos") || "",
    isPublished: formData.get("isPublished") === "on",
    sortOrder: formData.get("sortOrder") || 0,
  });

  if (!parsed.success) {
    return { ok: false, error: "Проверьте поля кейса" };
  }

  const photos = parsed.data.photos
    ? parsed.data.photos
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const data = {
    companyName: parsed.data.companyName,
    slug: parsed.data.slug,
    giftCount: parsed.data.giftCount,
    occasion: parsed.data.occasion,
    deadlineLabel: parsed.data.deadlineLabel,
    task: parsed.data.task,
    solution: parsed.data.solution,
    result: parsed.data.result,
    logoUrl: parsed.data.logoUrl || null,
    showLogo: parsed.data.showLogo ?? true,
    photos,
    isPublished: parsed.data.isPublished ?? true,
    sortOrder: parsed.data.sortOrder ?? 0,
  };

  if (id) {
    await prisma.clientCase.update({ where: { id }, data });
  } else {
    await prisma.clientCase.create({ data });
  }

  revalidatePath("/cases");
  revalidatePath("/admin/cases");
  return { ok: true };
}

export async function deleteClientCase(id: string): Promise<ActionResult> {
  await requireAdmin();
  await prisma.clientCase.delete({ where: { id } });
  revalidatePath("/cases");
  revalidatePath("/admin/cases");
  return { ok: true };
}
