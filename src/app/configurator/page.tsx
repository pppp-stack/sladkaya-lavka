import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { ConfiguratorWizard } from "./configurator-wizard";

export const metadata: Metadata = {
  title: "Конфигуратор подарков",
  description:
    "Подберите корпоративный подарочный набор за 1 минуту и получите коммерческое предложение.",
};

export default function ConfiguratorPage() {
  return (
    <div className="bg-gradient-to-b from-accent-soft/40 via-white to-white pb-20 pt-10 sm:pt-14">
      <Container className="space-y-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">
            Для бизнеса
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Конфигуратор корпоративных подарков
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base font-medium text-muted-foreground sm:text-lg">
            Ответьте на 8 коротких вопросов — подберём наборы и подготовим
            коммерческое предложение.
          </p>
        </div>
        <div className="mx-auto max-w-4xl">
          <ConfiguratorWizard />
        </div>
      </Container>
    </div>
  );
}
