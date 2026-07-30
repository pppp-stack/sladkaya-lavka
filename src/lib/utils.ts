import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format price in rubles: 1490 → "1 490 ₽" */
export function formatPrice(n: number): string {
  return (
    new Intl.NumberFormat("ru-RU", {
      style: "decimal",
      maximumFractionDigits: 0,
    }).format(n) + " ₽"
  );
}

/** Format date for UI: "29 июля 2026" */
export function formatDate(
  date: Date | string,
  pattern = "d MMMM yyyy",
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, pattern, { locale: ru });
}
