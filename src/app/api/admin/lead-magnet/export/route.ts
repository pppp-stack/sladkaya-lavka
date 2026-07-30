import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
  }

  const rows = await prisma.leadMagnetDownload.findMany({
    orderBy: { createdAt: "desc" },
  });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Сладкая лавка";
  const sheet = workbook.addWorksheet("Лид-магнит");

  sheet.columns = [
    { header: "Дата", key: "createdAt", width: 20 },
    { header: "Имя", key: "name", width: 22 },
    { header: "Email", key: "email", width: 28 },
    { header: "Источник", key: "source", width: 28 },
    { header: "PDF", key: "pdfName", width: 36 },
  ];
  sheet.getRow(1).font = { bold: true };

  for (const row of rows) {
    sheet.addRow({
      createdAt: row.createdAt.toLocaleString("ru-RU"),
      name: row.name,
      email: row.email,
      source: row.source,
      pdfName: row.pdfName,
    });
  }

  const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="lead-magnet-downloads.xlsx"',
    },
  });
}
