import { NextRequest, NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import ExcelJS from "exceljs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ORDER_STATUS_LABELS } from "@/lib/admin";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
  }

  const statusParam = req.nextUrl.searchParams.get("status");
  const status =
    statusParam &&
    statusParam !== "ALL" &&
    Object.values(OrderStatus).includes(statusParam as OrderStatus)
      ? (statusParam as OrderStatus)
      : undefined;

  const orders = await prisma.order.findMany({
    where: status ? { status } : undefined,
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Сладкая лавка";
  const sheet = workbook.addWorksheet("Заказы");

  sheet.columns = [
    { header: "Номер", key: "orderNumber", width: 18 },
    { header: "Дата", key: "createdAt", width: 18 },
    { header: "Статус", key: "status", width: 16 },
    { header: "Клиент", key: "name", width: 22 },
    { header: "Телефон", key: "phone", width: 16 },
    { header: "Email", key: "email", width: 24 },
    { header: "Компания", key: "company", width: 22 },
    { header: "ИНН", key: "inn", width: 14 },
    { header: "Сумма", key: "total", width: 12 },
    { header: "Позиции", key: "items", width: 40 },
    { header: "Комментарий", key: "comment", width: 30 },
    { header: "Комментарий админа", key: "adminComment", width: 30 },
  ];
  sheet.getRow(1).font = { bold: true };

  for (const order of orders) {
    sheet.addRow({
      orderNumber: order.orderNumber,
      createdAt: order.createdAt.toLocaleString("ru-RU"),
      status: ORDER_STATUS_LABELS[order.status],
      name: order.name,
      phone: order.phone,
      email: order.email,
      company: order.company ?? "",
      inn: order.inn ?? "",
      total: order.total,
      items: order.items
        .map((i) => `${i.customName ?? i.productId ?? "позиция"} × ${i.quantity}`)
        .join("; "),
      comment: order.comment ?? "",
      adminComment: order.adminComment ?? "",
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const filename = `orders-${new Date().toISOString().slice(0, 10)}.xlsx`;

  return new NextResponse(Buffer.from(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}