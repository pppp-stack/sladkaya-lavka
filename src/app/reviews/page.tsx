import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { MyReviewsWidget } from "@/components/shared/my-reviews-widget";
import { CtaBlock } from "@/components/shared/cta-block";

export const metadata: Metadata = {
  title: "Отзывы",
  description:
    "Реальные отзывы клиентов о подарочных наборах «Сладкая лавка».",
};

export default function ReviewsPage() {
  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-10">
        <SectionHeading
          eyebrow="Отзывы"
          title="Что говорят наши клиенты"
          description="Отзывы с площадки MyReviews — о наборах, сроках и корпоративных заказах."
        />

        <MyReviewsWidget />

        <CtaBlock
          title="Готовы заказать?"
          description="Подберём набор под бюджет и сроки вашей компании."
          primaryHref="/configurator"
          primaryLabel="Подобрать подарок"
          secondaryHref="/catalog"
          secondaryLabel="В каталог"
        />
      </Container>
    </div>
  );
}
