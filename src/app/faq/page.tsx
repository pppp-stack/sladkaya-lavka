import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Частые вопросы о заказах и доставке Сладкой лавки.",
};

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const faqs = await prisma.faqItem.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-10">
        <SectionHeading
          eyebrow="FAQ"
          title="Частые вопросы"
          description="Если не нашли ответ — напишите нам на hello@sladkaya-lavka.ru."
        />
        <Accordion type="single" collapsible className="max-w-3xl">
          {faqs.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        {faqs.length === 0 && (
          <p className="text-muted-foreground">Вопросы скоро появятся.</p>
        )}
      </Container>
    </div>
  );
}
