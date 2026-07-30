import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";

export const metadata: Metadata = {
  title: "Контакты",
  description: "Связаться со Сладкой лавкой.",
};

export default function ContactsPage() {
  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="Контакты"
          title="Свяжитесь с нами"
          description="Ответим на вопросы по заказам, корпоративным поставкам и срокам."
        />

        <div className="grid gap-10 max-w-2xl sm:grid-cols-2">
          <div className="space-y-2">
            <h2 className="text-sm font-medium text-muted-foreground">Email</h2>
            <a
              href="mailto:hello@sladkaya-lavka.ru"
              className="font-display text-2xl font-medium transition-colors hover:text-accent"
            >
              hello@sladkaya-lavka.ru
            </a>
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-medium text-muted-foreground">Телефон</h2>
            <a
              href="tel:+78001234567"
              className="font-display text-2xl font-medium transition-colors hover:text-accent"
            >
              +7 (800) 123-45-67
            </a>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <h2 className="text-sm font-medium text-muted-foreground">
              Режим работы
            </h2>
            <p className="text-lg">Пн–Пт, 10:00–19:00 (МСК)</p>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <h2 className="text-sm font-medium text-muted-foreground">Адрес</h2>
            <p className="text-lg leading-relaxed">
              Москва. Точный адрес склада для самовывоза сообщаем после
              согласования заказа.
            </p>
          </div>
        </div>
      </Container>
    </div>
  );
}
