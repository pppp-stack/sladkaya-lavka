import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";

export const metadata: Metadata = {
  title: "Политика конфиденциальности",
};

export default function PrivacyPage() {
  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container size="narrow" className="space-y-8">
        <SectionHeading
          title="Политика конфиденциальности"
          description="Как мы обрабатываем персональные данные пользователей сайта."
        />
        <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
          <p>
            Оставляя заявку или оформляя заказ на сайте «Сладкая лавка», вы
            соглашаетесь на обработку персональных данных (имя, телефон, email,
            данные компании) в целях связи, исполнения заказа и улучшения
            сервиса.
          </p>
          <p>
            Данные не передаются третьим лицам, за исключением случаев,
            необходимых для доставки, оплаты и исполнения обязательств по
            договору, а также требований законодательства РФ.
          </p>
          <p>
            Вы можете запросить уточнение, обновление или удаление данных,
            написав на{" "}
            <a
              href="mailto:hello@sladkaya-lavka.ru"
              className="text-foreground underline-offset-4 hover:underline"
            >
              hello@sladkaya-lavka.ru
            </a>
            .
          </p>
          <p>
            Сайт может использовать технические cookie для работы корзины и
            авторизации. Продолжая пользоваться сайтом, вы соглашаетесь с этой
            политикой.
          </p>
        </div>
      </Container>
    </div>
  );
}
