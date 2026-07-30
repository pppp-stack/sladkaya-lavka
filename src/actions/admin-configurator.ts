"use server";

import { revalidatePath } from "next/cache";
import { QuizLeadStatus } from "@prisma/client";
import ExcelJS from "exceljs";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export async function updateQuizLeadStatus(id: string, status: QuizLeadStatus) {
  await requireAdmin();
  await prisma.quizLead.update({ where: { id }, data: { status } });
  revalidatePath("/admin/configurator");
  revalidatePath(`/admin/configurator/${id}`);
}

export async function updateQuizLeadComment(id: string, adminComment: string) {
  await requireAdmin();
  await prisma.quizLead.update({
    where: { id },
    data: { adminComment: adminComment.trim() || null },
  });
  revalidatePath(`/admin/configurator/${id}`);
}

export async function deleteQuizLead(id: string) {
  await requireAdmin();
  await prisma.quizLead.delete({ where: { id } });
  revalidatePath("/admin/configurator");
}

export async function getConfiguratorAnalytics() {
  await requireAdmin();

  const [starts, completes, leads, allLeads] = await Promise.all([
    prisma.quizAnalyticsEvent.count({ where: { type: "start" } }),
    prisma.quizAnalyticsEvent.count({ where: { type: "complete" } }),
    prisma.quizLead.count(),
    prisma.quizLead.findMany({
      select: {
        occasion: true,
        budget: true,
        employeeCount: true,
      },
    }),
  ]);

  const top = (key: "occasion" | "budget" | "employeeCount") => {
    const map = new Map<string, number>();
    for (const row of allLeads) {
      const v = row[key];
      map.set(v, (map.get(v) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  };

  const completionRate = starts > 0 ? Math.round((completes / starts) * 100) : 0;
  const contactRate = completes > 0 ? Math.round((leads / completes) * 100) : 0;

  return {
    starts,
    completes,
    leads,
    completionRate,
    contactRate,
    popularOccasion: top("occasion"),
    popularBudget: top("budget"),
    popularCount: top("employeeCount"),
  };
}

export async function exportQuizLeadsExcel() {
  await requireAdmin();
  const leads = await prisma.quizLead.findMany({
    orderBy: { createdAt: "desc" },
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Конфигуратор");
  ws.columns = [
    { header: "Дата", key: "date", width: 18 },
    { header: "Имя", key: "name", width: 20 },
    { header: "Компания", key: "company", width: 24 },
    { header: "Телефон", key: "phone", width: 16 },
    { header: "Email", key: "email", width: 24 },
    { header: "Для кого", key: "recipientType", width: 18 },
    { header: "Повод", key: "occasion", width: 16 },
    { header: "Количество", key: "employeeCount", width: 18 },
    { header: "Бюджет", key: "budget", width: 16 },
    { header: "Логотип", key: "needLogo", width: 10 },
    { header: "Открытка", key: "needCard", width: 10 },
    { header: "Доставка", key: "needDelivery", width: 12 },
    { header: "Срок", key: "deadline", width: 22 },
    { header: "Статус", key: "status", width: 14 },
  ];

  for (const lead of leads) {
    ws.addRow({
      date: lead.createdAt.toLocaleString("ru-RU"),
      name: lead.name,
      company: lead.company,
      phone: lead.phone,
      email: lead.email,
      recipientType: lead.recipientType,
      occasion: lead.occasion,
      employeeCount: lead.employeeCount,
      budget: lead.budget,
      needLogo: lead.needLogo,
      needCard: lead.needCard,
      needDelivery: lead.needDelivery,
      deadline: lead.deadline,
      status: lead.status,
    });
  }

  const dir = path.join(process.cwd(), "public", "exports");
  await mkdir(dir, { recursive: true });
  const filename = `configurator-leads-${Date.now()}.xlsx`;
  const filePath = path.join(dir, filename);
  await writeFile(filePath, Buffer.from(await wb.xlsx.writeBuffer()));
  return `/exports/${filename}`;
}
