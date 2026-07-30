import { prisma } from "@/lib/prisma";
import { QUIZ_LEAD_STATUS_LABELS } from "@/lib/admin-labels";
import {
  answerCallbackQuery,
  editTelegramMessage,
  sendTelegramMessage,
} from "@/lib/telegram";
import { formatDate, formatPrice } from "@/lib/utils";

type TelegramUser = {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
};

type TelegramUpdate = {
  update_id: number;
  message?: {
    message_id: number;
    text?: string;
    chat: { id: number; type: string };
    from?: TelegramUser;
  };
  callback_query?: {
    id: string;
    data?: string;
    from: TelegramUser;
    message?: {
      message_id: number;
      chat: { id: number };
    };
  };
};

function mainKeyboard() {
  return {
    keyboard: [
      [{ text: "📥 Входящие заявки" }, { text: "🆕 Новые" }],
      [{ text: "📊 Статистика" }, { text: "ℹ️ Помощь" }],
    ],
    resize_keyboard: true,
  };
}

function leadButtons(leadId: string, hasPrev: boolean, hasNext: boolean, index: number) {
  const row = [];
  if (hasPrev) row.push({ text: "⬅️", callback_data: `lead:${index - 1}` });
  row.push({ text: "Открыть", callback_data: `open:${leadId}` });
  if (hasNext) row.push({ text: "➡️", callback_data: `lead:${index + 1}` });
  return {
    inline_keyboard: [
      row,
      [
        { text: "Связались", callback_data: `status:${leadId}:CONTACTED` },
        { text: "КП отправлено", callback_data: `status:${leadId}:PROPOSAL_SENT` },
      ],
    ],
  };
}

async function ensureSubscriber(user: TelegramUser, chatId: string) {
  return prisma.telegramSubscriber.upsert({
    where: { chatId },
    create: {
      chatId,
      username: user.username ?? null,
      firstName: user.first_name ?? null,
      lastName: user.last_name ?? null,
      isActive: true,
    },
    update: {
      username: user.username ?? null,
      firstName: user.first_name ?? null,
      lastName: user.last_name ?? null,
      isActive: true,
    },
  });
}

async function listLeads(onlyNew = false) {
  return prisma.quizLead.findMany({
    where: onlyNew ? { status: "NEW" } : undefined,
    orderBy: { createdAt: "desc" },
    take: 20,
  });
}

function formatLeadShort(
  lead: Awaited<ReturnType<typeof listLeads>>[number],
  index: number,
  total: number,
) {
  return [
    `<b>Заявка ${index + 1} из ${total}</b>`,
    `📅 ${formatDate(lead.createdAt, "d MMM yyyy HH:mm")}`,
    `👤 ${lead.name} · ${lead.company}`,
    `📞 ${lead.phone}`,
    `✉️ ${lead.email}`,
    `🎁 ${lead.recipientType} · ${lead.occasion}`,
    `👥 ${lead.employeeCount}`,
    `💰 ${lead.budget}`,
    `📌 ${QUIZ_LEAD_STATUS_LABELS[lead.status]}`,
  ].join("\n");
}

function formatLeadFull(lead: Awaited<ReturnType<typeof listLeads>>[number]) {
  const budget =
    lead.estimatedBudgetMin != null && lead.estimatedBudgetMax != null
      ? `${formatPrice(lead.estimatedBudgetMin)} – ${formatPrice(lead.estimatedBudgetMax)}`
      : "—";

  return [
    "<b>📄 Входящая заявка</b>",
    "",
    `Дата: ${formatDate(lead.createdAt, "d MMMM yyyy, HH:mm")}`,
    `Статус: ${QUIZ_LEAD_STATUS_LABELS[lead.status]}`,
    "",
    `Имя: ${lead.name}`,
    `Компания: ${lead.company}`,
    `Телефон: ${lead.phone}`,
    `Email: ${lead.email}`,
    "",
    `Для кого: ${lead.recipientType}`,
    `Повод: ${lead.occasion}`,
    `Количество: ${lead.employeeCount}`,
    `Бюджет: ${lead.budget}`,
    `Логотип: ${lead.needLogo}`,
    `Открытка: ${lead.needCard}`,
    `Доставка: ${lead.needDelivery}`,
    `Срок: ${lead.deadline}`,
    `Ориентир: ${budget}`,
  ].join("\n");
}

async function sendLeadsList(chatId: string, onlyNew = false, index = 0) {
  const leads = await listLeads(onlyNew);
  if (leads.length === 0) {
    await sendTelegramMessage(
      chatId,
      onlyNew ? "Новых заявок пока нет." : "Заявок пока нет.",
      { reply_markup: mainKeyboard() },
    );
    return;
  }

  const i = Math.max(0, Math.min(index, leads.length - 1));
  const lead = leads[i];
  await sendTelegramMessage(chatId, formatLeadShort(lead, i, leads.length), {
    reply_markup: leadButtons(lead.id, i > 0, i < leads.length - 1, i),
  });
}

async function sendStats(chatId: string) {
  const [total, neu, contacted, won, subscribers] = await Promise.all([
    prisma.quizLead.count(),
    prisma.quizLead.count({ where: { status: "NEW" } }),
    prisma.quizLead.count({ where: { status: "CONTACTED" } }),
    prisma.quizLead.count({ where: { status: "WON" } }),
    prisma.telegramSubscriber.count({ where: { isActive: true } }),
  ]);

  await sendTelegramMessage(
    chatId,
    [
      "<b>📊 Статистика заявок</b>",
      "",
      `Всего: ${total}`,
      `Новые: ${neu}`,
      `Связались: ${contacted}`,
      `Сделки: ${won}`,
      `Подписчиков бота: ${subscribers}`,
    ].join("\n"),
    { reply_markup: mainKeyboard() },
  );
}

async function handleStart(chatId: string, user: TelegramUser) {
  await ensureSubscriber(user, chatId);
  await sendTelegramMessage(
    chatId,
    [
      `<b>Сладкая лавка — заявки</b>`,
      "",
      `Привет${user.first_name ? `, ${user.first_name}` : ""}!`,
      "Вы подписаны на входящие заявки с сайта.",
      "",
      "Команды:",
      "/leads — все заявки",
      "/new — только новые",
      "/stats — статистика",
      "/stop — отписаться от уведомлений",
      "",
      "Или пользуйтесь кнопками ниже.",
    ].join("\n"),
    { reply_markup: mainKeyboard() },
  );
}

export async function handleTelegramUpdate(update: TelegramUpdate): Promise<void> {
  const callback = update.callback_query;
  if (callback?.from && callback.message) {
    const chatId = String(callback.message.chat.id);
    await ensureSubscriber(callback.from, chatId);
    const data = callback.data ?? "";

    if (data.startsWith("lead:")) {
      const index = Number(data.split(":")[1] || 0);
      const leads = await listLeads(false);
      if (!leads.length) {
        await answerCallbackQuery(callback.id, "Нет заявок");
        return;
      }
      const i = Math.max(0, Math.min(index, leads.length - 1));
      const lead = leads[i];
      await editTelegramMessage(
        chatId,
        callback.message.message_id,
        formatLeadShort(lead, i, leads.length),
        {
          reply_markup: leadButtons(lead.id, i > 0, i < leads.length - 1, i),
        },
      );
      await answerCallbackQuery(callback.id);
      return;
    }

    if (data.startsWith("open:")) {
      const id = data.slice(5);
      const lead = await prisma.quizLead.findUnique({ where: { id } });
      if (!lead) {
        await answerCallbackQuery(callback.id, "Заявка не найдена");
        return;
      }
      await sendTelegramMessage(chatId, formatLeadFull(lead), {
        reply_markup: {
          inline_keyboard: [
            [
              { text: "Связались", callback_data: `status:${id}:CONTACTED` },
              { text: "КП отправлено", callback_data: `status:${id}:PROPOSAL_SENT` },
            ],
            [
              { text: "Сделка", callback_data: `status:${id}:WON` },
              { text: "Отказ", callback_data: `status:${id}:LOST` },
            ],
          ],
        },
      });
      await answerCallbackQuery(callback.id);
      return;
    }

    if (data.startsWith("status:")) {
      const [, id, status] = data.split(":");
      if (!id || !status) {
        await answerCallbackQuery(callback.id, "Ошибка");
        return;
      }
      try {
        await prisma.quizLead.update({
          where: { id },
          data: {
            status: status as
              | "NEW"
              | "CONTACTED"
              | "PROPOSAL_SENT"
              | "WON"
              | "LOST",
          },
        });
        await answerCallbackQuery(callback.id, "Статус обновлён");
        const lead = await prisma.quizLead.findUnique({ where: { id } });
        if (lead && callback.message) {
          await editTelegramMessage(
            chatId,
            callback.message.message_id,
            formatLeadFull(lead),
            {
              reply_markup: {
                inline_keyboard: [
                  [
                    { text: "Связались", callback_data: `status:${id}:CONTACTED` },
                    {
                      text: "КП отправлено",
                      callback_data: `status:${id}:PROPOSAL_SENT`,
                    },
                  ],
                  [
                    { text: "Сделка", callback_data: `status:${id}:WON` },
                    { text: "Отказ", callback_data: `status:${id}:LOST` },
                  ],
                ],
              },
            },
          );
        }
      } catch {
        await answerCallbackQuery(callback.id, "Не удалось обновить");
      }
      return;
    }

    await answerCallbackQuery(callback.id);
    return;
  }

  const message = update.message;
  if (!message?.from || !message.text) return;

  const chatId = String(message.chat.id);
  const text = message.text.trim();
  const user = message.from;

  if (text === "/start" || text.startsWith("/start ")) {
    await handleStart(chatId, user);
    return;
  }

  await ensureSubscriber(user, chatId);

  if (text === "/stop") {
    await prisma.telegramSubscriber.updateMany({
      where: { chatId },
      data: { isActive: false },
    });
    await sendTelegramMessage(
      chatId,
      "Вы отписались от уведомлений. Чтобы снова получать заявки — /start",
    );
    return;
  }

  if (
    text === "/leads" ||
    text === "📥 Входящие заявки" ||
    text.toLowerCase() === "заявки"
  ) {
    await sendLeadsList(chatId, false, 0);
    return;
  }

  if (text === "/new" || text === "🆕 Новые") {
    await sendLeadsList(chatId, true, 0);
    return;
  }

  if (text === "/stats" || text === "📊 Статистика") {
    await sendStats(chatId);
    return;
  }

  if (text === "/help" || text === "ℹ️ Помощь") {
    await sendTelegramMessage(
      chatId,
      [
        "<b>Помощь</b>",
        "",
        "/start — подписка на заявки",
        "/leads — все входящие заявки",
        "/new — только новые",
        "/stats — статистика",
        "/stop — отписаться",
      ].join("\n"),
      { reply_markup: mainKeyboard() },
    );
    return;
  }

  await sendTelegramMessage(
    chatId,
    "Используйте кнопки меню или /leads, чтобы смотреть заявки.",
    { reply_markup: mainKeyboard() },
  );
}
