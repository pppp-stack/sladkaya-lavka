import type { LeadType, OrderStatus, QuizLeadStatus } from "@prisma/client";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: "Новый",
  PROCESSING: "В обработке",
  INVOICE_SENT: "Счёт отправлен",
  SHIPPED: "Отправлен",
  COMPLETED: "Завершён",
  CANCELLED: "Отменён",
};

export const LEAD_TYPE_LABELS: Record<LeadType, string> = {
  QUIZ: "Квиз",
  CORPORATE: "Корпоративный",
  QUICK_ORDER: "Быстрый заказ",
};

export const QUIZ_LEAD_STATUS_LABELS: Record<QuizLeadStatus, string> = {
  NEW: "Новая",
  CONTACTED: "Связались",
  PROPOSAL_SENT: "КП отправлено",
  WON: "Сделка",
  LOST: "Отказ",
};

export function slugify(text: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh",
    з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
    п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts",
    ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };

  return text
    .toLowerCase()
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
