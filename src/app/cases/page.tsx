import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CtaBlock } from "@/components/shared/cta-block";
import { Badge } from "@/components/ui/badge";
import { getPublishedCases } from "@/lib/marketing";

export const metadata: Metadata = {
  title: "Кейсы клиентов",
  description:
    "Реальные корпоративные заказы: задачи, решения и результаты «Сладкой лавки».",
};

export const dynamic = "force-dynamic";

export default async function CasesPage() {
  const cases = await getPublishedCases();

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="Кейсы"
          title="Реальные заказы, которые укрепляют доверие"
          description="Показываем, как закрываем корпоративные задачи: объём, сроки, решение и результат."
        />

        {cases.length === 0 ? (
          <p className="text-muted-foreground">Кейсы скоро появятся.</p>
        ) : (
          <div className="space-y-10">
            {cases.map((item) => (
              <article
                key={item.id}
                id={item.slug}
                className="overflow-hidden rounded-[1.75rem] border border-border bg-card"
              >
                <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
                  <div className="space-y-6 p-6 sm:p-8 lg:p-10">
                    <div className="flex flex-wrap items-center gap-3">
                      {item.showLogo && item.logoUrl ? (
                        <div className="relative h-12 w-28 overflow-hidden rounded-xl border border-border bg-white">
                          <Image
                            src={item.logoUrl}
                            alt={item.companyName}
                            fill
                            unoptimized
                            className="object-contain p-2"
                          />
                        </div>
                      ) : null}
                      <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                        {item.companyName}
                      </h2>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">{item.occasion}</Badge>
                      <Badge variant="outline">{item.giftCount} подарков</Badge>
                      <Badge variant="outline">Срок: {item.deadlineLabel}</Badge>
                    </div>

                    <div className="space-y-4 text-sm leading-relaxed sm:text-base">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                          Задача
                        </p>
                        <p className="mt-1 text-muted-foreground">{item.task}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                          Решение
                        </p>
                        <p className="mt-1 text-muted-foreground">
                          {item.solution}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                          Результат
                        </p>
                        <p className="mt-1 font-medium text-foreground">
                          {item.result}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2 bg-muted/40 p-3 sm:p-4 lg:grid-cols-2">
                    {(item.photos.length
                      ? item.photos
                      : ["/images/hero-gift.jpg", "/images/hero-corporate.jpg"]
                    )
                      .slice(0, 4)
                      .map((src, idx) => (
                        <div
                          key={`${item.id}-${idx}`}
                          className="relative aspect-[4/3] overflow-hidden rounded-2xl"
                        >
                          <Image
                            src={src}
                            alt={`${item.companyName} — набор ${idx + 1}`}
                            fill
                            unoptimized
                            className="object-cover"
                            sizes="(max-width: 1024px) 100vw, 40vw"
                          />
                        </div>
                      ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <CtaBlock
          title="Хотите такой же результат?"
          description="Подберём набор под бюджет, сроки и бренд вашей компании."
          primaryHref="/configurator"
          primaryLabel="Подобрать подарок"
          secondaryHref="/corporate"
          secondaryLabel="Корпоративным клиентам"
        />

        <p className="text-center text-sm text-muted-foreground">
          Смотрите также{" "}
          <Link href="/catalog" className="font-semibold text-accent hover:underline">
            каталог наборов
          </Link>
          .
        </p>
      </Container>
    </div>
  );
}
