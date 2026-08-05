/** Occasion / audience categories used as product tags and catalog filters. */
export const PRODUCT_CATEGORIES = [
  "Подарки сотрудникам из 90х",
  "Подарки детям сотрудников",
  "Новогодние подарки",
  "Welcome Box",
  "Подарки клиентам",
  "Подарки партнерам",
  "Конференции",
  "Выставки",
  "Корпоративы",
  "Маркетинговые акции",
  "День рождения компании",
  "Выпускные",
  "Школьникам",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
