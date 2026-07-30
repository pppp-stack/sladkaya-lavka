import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CtaBlock } from "@/components/shared/cta-block";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "О компании",
  description: "Сладкая лавка — премиальные наборы со вкусами 90-х.",
};

export default function AboutPage() {
  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-16">
        <section className="max-w-3xl space-y-6">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
            О компании
          </p>
          <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
            Сладкая лавка
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Мы собираем подарочные наборы со вкусами, которые помнит целое
            поколение: жвачки с вкладышами, леденцы у метро, шоколад в ярких
            обёртках. Только теперь — в аккуратной современной упаковке и с
            заботой о качестве.
          </p>
        </section>

        <section className="grid gap-10 md:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-medium">Миссия</h2>
            <p className="text-muted-foreground leading-relaxed">
              Дарить тёплую ностальгию без хаоса: просто выбрать набор, оформить
              заказ и получить красивый бокс вовремя — для себя, друзей или
              всей компании.
            </p>
          </div>
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-medium">Для бизнеса</h2>
            <p className="text-muted-foreground leading-relaxed">
              Помогаем HR и маркетингу закрывать праздники и партнёрские
              подарки: единый стиль, счёт, документы и персональный менеджер.
            </p>
          </div>
        </section>

        <SectionHeading
          title="Как мы работаем"
          description="Каталог, конструктор или квиз — выбирайте удобный путь."
        />
        <div className="flex flex-wrap gap-3">
          <Button variant="accent" asChild>
            <Link href="/catalog">Каталог</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/konstruktor">Конструктор</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/corporate">Корпоративным</Link>
          </Button>
        </div>

        <CtaBlock
          title="Готовы подобрать набор?"
          primaryHref="/quiz"
          primaryLabel="Пройти квиз"
          secondaryHref="/contacts"
          secondaryLabel="Связаться"
        />
      </Container>
    </div>
  );
}
