import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";

export const metadata: Metadata = {
  title: "Пользовательское соглашение",
};

export default function TermsPage() {
  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container size="narrow" className="space-y-8">
        <SectionHeading
          title="Пользовательское соглашение"
          description="Условия использования сайта и оформления заказов."
        />
        <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
          <p>
            Сайт «Сладкая лавка» предоставляет информацию о товарах и услугах, а
            также возможность оформить заказ или заявку. Размещение заказа не
            является автоматическим договором купли-продажи до подтверждения
            менеджером наличия, сроков и стоимости.
          </p>
          <p>
            Цены на сайте указаны в рублях и могут уточняться при подтверждении
            заказа. Для юридических лиц условия поставки и оплаты фиксируются в
            счёте и сопроводительных документах.
          </p>
          <p>
            Пользователь обязуется указывать достоверные контактные данные.
            «Сладкая лавка» вправе отказать в исполнении заказа при невозможности
            связаться с покупателем или при выявлении недостоверных сведений.
          </p>
          <p>
            По вопросам претензий и возврата обращайтесь на{" "}
            <a
              href="mailto:hello@sladkaya-lavka.ru"
              className="text-foreground underline-offset-4 hover:underline"
            >
              hello@sladkaya-lavka.ru
            </a>
            .
          </p>
        </div>
      </Container>
    </div>
  );
}
