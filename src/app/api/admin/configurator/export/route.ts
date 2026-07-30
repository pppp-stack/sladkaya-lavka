import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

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

  const buffer = Buffer.from(await wb.xlsx.writeBuffer());
  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="configurator-leads.xlsx"`,
    },
  });
}
