import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CtaBlock } from "@/components/shared/cta-block";

export const metadata: Metadata = {
  title: "Доставка и оплата",
  description: "Условия доставки и оплаты заказов Сладкой лавки.",
};

const sections = [
  {
    title: "Доставка по Москве",
    text: "Обычно 1–2 рабочих дня после подтверждения заказа. Точную дату согласуем при звонке менеджера.",
  },
  {
    title: "Регионы",
    text: "Отправляем транспортными компаниями. Срок зависит от направления — укажем при оформлении.",
  },
  {
    title: "Оплата для физлиц",
    text: "Банковской картой по ссылке или иным способом, который согласуем при подтверждении заказа.",
  },
  {
    title: "Оплата для юрлиц",
    text: "Выставляем счёт на оплату. После поступления средств готовим отгрузку и закрывающие документы.",
  },
  {
    title: "Самовывоз",
    text: "Возможен по согласованию. Адрес и время уточняйте у менеджера после оформления заказа.",
  },
];

export default function DeliveryPage() {
  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="Сервис"
          title="Доставка и оплата"
          description="Прозрачные условия без сюрпризов на финальном шаге."
        />
        <div className="grid gap-8 max-w-3xl">
          {sections.map((s) => (
            <div key={s.title} className="space-y-2 border-t border-border pt-6">
              <h2 className="font-display text-xl font-medium">{s.title}</h2>
              <p className="text-muted-foreground leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
        <CtaBlock
          title="Остались вопросы?"
          primaryHref="/contacts"
          primaryLabel="Написать нам"
          secondaryHref="/faq"
          secondaryLabel="FAQ"
        />
      </Container>
    </div>
  );
}
