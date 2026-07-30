/**
 * Telegram Bot API — токены только из .env
 */

import { prisma } from "@/lib/prisma";

function getToken(): string | null {
  return process.env.TELEGRAM_BOT_TOKEN?.trim() || null;
}

async function telegramApi<T = unknown>(
  method: string,
  body: Record<string, unknown>,
): Promise<T | null> {
  const token = getToken();
  if (!token) {
    console.log(`[telegram] ${method} skipped — no token`, body);
    return null;
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as { ok: boolean; result?: T; description?: string };
    if (!data.ok) {
      console.error(`[telegram] ${method} failed:`, data.description);
      return null;
    }
    return data.result ?? null;
  } catch (err) {
    console.error(`[telegram] ${method} network error:`, err);
    return null;
  }
}

export async function sendTelegramMessage(
  chatId: string,
  text: string,
  extra?: Record<string, unknown>,
): Promise<boolean> {
  const result = await telegramApi("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...extra,
  });
  return result != null;
}

/** Отправка всем активным подписчикам (+ fallback TELEGRAM_CHAT_ID) */
export async function sendTelegramNotification(
  message: string,
  extra?: Record<string, unknown>,
): Promise<{ ok: boolean; sent: number }> {
  const token = getToken();
  if (!token) {
    console.log("[telegram] Bot not configured — preview:\n", message);
    return { ok: false, sent: 0 };
  }

  const subscribers = await prisma.telegramSubscriber.findMany({
    where: { isActive: true },
    select: { chatId: true },
  });

  const chatIds = new Set(subscribers.map((s) => s.chatId));
  const fallback = process.env.TELEGRAM_CHAT_ID?.trim();
  if (fallback) chatIds.add(fallback);

  if (chatIds.size === 0) {
    console.log("[telegram] No subscribers — preview:\n", message);
    return { ok: false, sent: 0 };
  }

  let sent = 0;
  for (const chatId of chatIds) {
    const ok = await sendTelegramMessage(chatId, message, extra);
    if (ok) sent += 1;
  }

  return { ok: sent > 0, sent };
}

export function formatConfiguratorTelegram(data: {
  recipientType: string;
  occasion: string;
  employeeCount: string;
  budget: string;
  needLogo: string;
  needCard: string;
  needDelivery: string;
  deadline: string;
  name: string;
  company: string;
  phone: string;
  email: string;
}): string {
  return [
    "🆕 <b>Новая заявка с конфигуратора</b>",
    "",
    `Для кого: ${data.recipientType}`,
    `Повод: ${data.occasion}`,
    `Количество: ${data.employeeCount}`,
    `Бюджет: ${data.budget}`,
    `Логотип: ${data.needLogo}`,
    `Открытка: ${data.needCard}`,
    `Доставка: ${data.needDelivery}`,
    `Срок: ${data.deadline}`,
    "",
    `Имя: ${data.name}`,
    `Компания: ${data.company}`,
    `Телефон: ${data.phone}`,
    `Email: ${data.email}`,
    "",
    "Откройте список: /leads",
  ].join("\n");
}

export async function answerCallbackQuery(
  callbackQueryId: string,
  text?: string,
): Promise<void> {
  await telegramApi("answerCallbackQuery", {
    callback_query_id: callbackQueryId,
    text,
    show_alert: false,
  });
}

export async function editTelegramMessage(
  chatId: string,
  messageId: number,
  text: string,
  extra?: Record<string, unknown>,
): Promise<void> {
  await telegramApi("editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...extra,
  });
}
