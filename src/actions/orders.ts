"use server";

import { z } from "zod";
import { ClientType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { sendOrderEmail } from "@/lib/email";
import { sendTelegramNotification } from "@/lib/telegram";
import { generateInvoicePdf } from "@/lib/pdf-invoice";
import { formatPrice } from "@/lib/utils";

const orderItemSchema = z.object({
  productId: z.string().optional().nullable(),
  customName: z.string().optional().nullable(),
  customComposition: z.any().optional().nullable(),
  quantity: z.number().int().positive(),
  price: z.number().int().nonnegative(),
  name: z.string().min(1),
});

const createOrderSchema = z
  .object({
    clientType: z.enum(["INDIVIDUAL", "LEGAL"]),
    name: z.string().min(2, "Укажите имя"),
    phone: z.string().min(6, "Укажите телефон"),
    email: z.string().email("Некорректный email"),
    company: z.string().optional().nullable(),
    inn: z.string().optional().nullable(),
    comment: z.string().optional().nullable(),
    items: z.array(orderItemSchema).min(1, "Корзина пуста"),
  })
  .superRefine((data, ctx) => {
    if (data.clientType === ClientType.LEGAL) {
      if (!data.company?.trim()) {
        ctx.addIssue({
          code: "custom",
          message: "Укажите название компании",
          path: ["company"],
        });
      }
      if (!data.inn?.trim() || data.inn.trim().length < 10) {
        ctx.addIssue({
          code: "custom",
          message: "Укажите корректный ИНН",
          path: ["inn"],
        });
      }
    }
  });

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export type CreateOrderResult =
  | { success: true; orderId: string; orderNumber: string }
  | { success: false; error: string };

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `SL-${y}${m}${d}-${suffix}`;
}

export async function createOrder(
  input: CreateOrderInput,
): Promise<CreateOrderResult> {
  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Проверьте данные заказа";
    return { success: false, error: message };
  }

  const data = parsed.data;
  const session = await auth();
  const total = data.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  let orderNumber = generateOrderNumber();
  for (let i = 0; i < 5; i++) {
    const exists = await prisma.order.findUnique({
      where: { orderNumber },
    });
    if (!exists) break;
    orderNumber = generateOrderNumber();
  }

  try {
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: session?.user?.id ?? null,
        clientType: data.clientType,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim().toLowerCase(),
        company: data.company?.trim() || null,
        inn: data.inn?.trim() || null,
        comment: data.comment?.trim() || null,
        total,
        items: {
          create: data.items.map((item) => ({
            productId: item.productId || null,
            customName: item.customName || null,
            customComposition: item.customComposition ?? undefined,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: { items: { include: { product: true } } },
    });

    const emailItems = data.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price,
    }));

    let invoicePdfPath: string | null = null;

    if (data.clientType === ClientType.LEGAL) {
      try {
        invoicePdfPath = await generateInvoicePdf({
          orderNumber: order.orderNumber,
          name: order.name,
          phone: order.phone,
          email: order.email,
          company: order.company,
          inn: order.inn,
          total: order.total,
          createdAt: order.createdAt,
          items: emailItems,
        });

        await prisma.order.update({
          where: { id: order.id },
          data: {
            invoicePdfPath,
            status: "INVOICE_SENT",
          },
        });
      } catch (err) {
        console.error("[createOrder] PDF invoice failed:", err);
      }
    }

    try {
      await sendOrderEmail({
        orderNumber: order.orderNumber,
        name: order.name,
        phone: order.phone,
        email: order.email,
        company: order.company,
        inn: order.inn,
        total: order.total,
        comment: order.comment,
        items: emailItems,
      });
    } catch (err) {
      console.error("[createOrder] Email failed:", err);
    }

    try {
      const itemsText = emailItems
        .map(
          (i) =>
            `• ${i.name} × ${i.quantity} — ${formatPrice(i.price * i.quantity)}`,
        )
        .join("\n");

      await sendTelegramNotification(
        `<b>Новый заказ ${order.orderNumber}</b>\n` +
          `${order.clientType === "LEGAL" ? "Юрлицо" : "Физлицо"}\n` +
          `${order.name}${order.company ? ` (${order.company})` : ""}\n` +
          `${order.phone} · ${order.email}\n` +
          `${itemsText}\n` +
          `<b>Итого: ${formatPrice(order.total)}</b>` +
          (invoicePdfPath ? `\nСчёт: ${invoicePdfPath}` : ""),
      );
    } catch (err) {
      console.error("[createOrder] Telegram failed:", err);
    }

    return {
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
    };
  } catch (err) {
    console.error("[createOrder]", err);
    return { success: false, error: "Не удалось создать заказ. Попробуйте позже." };
  }
}
