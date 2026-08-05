"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Gift,
  Heart,
  Package,
  Palette,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProductSlider } from "@/components/products/product-slider";
import { FadeIn, Stagger, StaggerItem } from "@/components/shared/motion";
import { ConfiguratorWizard } from "@/app/configurator/configurator-wizard";
import type { ProductCardData } from "@/components/products/product-card";

type ReviewCard = {
  id: string;
  author: string;
  text: string;
  company: string | null;
  rating: number;
};

type FaqCard = {
  id: string;
  question: string;
  answer: string;
};

const heroFeatures = [
  { icon: Truck, text: "Доставка по всей России" },
  { icon: Heart, text: "Натуральные сладости со вкусом детства" },
  { icon: Building2, text: "Корпоративные заказы любого объёма" },
];

const promoCards = [
  {
    href: "/konstruktor",
    title: "Конструктор набора",
    text: "Соберите идеальный подарок из любимых сладостей 90-х",
    cta: "Собрать набор",
    bg: "bg-promo-purple",
    image: "/sweets/assorti.jpg",
  },
  {
    href: "/corporate",
    title: "Быстрый заказ для компаний",
    text: "Оставьте заявку — подготовим счёт и предложим наборы под бюджет",
    cta: "Оставить заявку",
    bg: "bg-promo-green",
    image: "/images/hero-corporate.jpg",
  },
  {
    href: "/configurator",
    title: "Подберите подарок за 1 минуту",
    text: "Ответьте на несколько вопросов — и мы подскажем лучшие наборы",
    cta: "Открыть конфигуратор",
    bg: "bg-promo-blue",
    image: "/products/nostalgia.jpg",
  },
];

const whyUs = [
  {
    icon: Sparkles,
    title: "Индивидуальный подход",
    text: "Подбираем наполнение и упаковку под повод, аудиторию и бюджет.",
  },
  {
    icon: CheckCircle2,
    title: "Быстрое оформление",
    text: "Заявка за минуты, счёт для юрлиц — сразу после заказа.",
  },
  {
    icon: Package,
    title: "Документы для юрлиц",
    text: "Договор, счёт, закрывающие документы без лишней бюрократии.",
  },
  {
    icon: Palette,
    title: "Брендирование",
    text: "Логотип, открытка и фирменная упаковка для вашей компании.",
  },
];

function HeroVisual() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 60, damping: 18 });
  const springY = useSpring(y, { stiffness: 60, damping: 18 });
  const floatX = useTransform(springX, (v) => v * 0.03);
  const floatY = useTransform(springY, (v) => v * 0.03);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left - rect.width / 2);
    y.set(e.clientY - rect.top - rect.height / 2);
  };

  return (
    <motion.div
      className="relative mx-auto aspect-square w-full max-w-[520px] lg:mx-0"
      onMouseMove={onMove}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      initial={reduce ? false : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="absolute inset-6 rounded-[2.5rem] bg-gradient-to-br from-accent-soft via-white to-promo-blue" />
      <motion.div style={{ x: floatX, y: floatY }} className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-mockup.jpg?v=20260805c"
          alt="Подарочный набор сладостей из 90-х"
          className="absolute inset-0 h-full w-full rounded-[2rem] object-cover shadow-[0_30px_80px_rgba(255,77,141,0.18)]"
        />
      </motion.div>
      <motion.div
        className="absolute -left-2 top-10 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-accent shadow-lg sm:left-4"
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        Вкус детства
      </motion.div>
      <div className="animate-float absolute -right-1 bottom-16 rounded-2xl bg-white/95 px-3 py-2 text-xs font-bold shadow-md sm:right-4">
        90-е навсегда
      </div>
    </motion.div>
  );
}

export function HomeContent({
  popular,
  reviews,
  faqs,
}: {
  popular: ProductCardData[];
  reviews: ReviewCard[];
  faqs: FaqCard[];
}) {
  const reduce = useReducedMotion();
  const review = reviews[0];

  return (
    <div className="pb-16">
      {/* HERO */}
      <section className="overflow-hidden bg-gradient-to-b from-accent-soft/50 via-white to-white">
        <Container className="grid items-center gap-10 py-10 lg:grid-cols-2 lg:gap-12 lg:py-16">
          <motion.div
            className="space-y-7"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              Сладости из{" "}
              <span className="text-accent">90-х</span> для сотрудников,
              клиентов и друзей
            </h1>
            <p className="max-w-lg text-lg font-medium leading-relaxed text-muted-foreground">
              Подарочные наборы со вкусом детства. Ностальгия, которая
              объединяет поколения.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                asChild
                variant="accent"
                size="lg"
                className="rounded-full px-7 font-extrabold shadow-[0_12px_30px_rgba(255,77,141,0.35)]"
              >
                <Link href="/catalog">Перейти в каталог</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-full border-2 border-border bg-white px-7 font-extrabold hover:border-accent hover:text-accent"
              >
                <Link href="/configurator">
                  <Gift className="size-4" />
                  Подобрать подарок за 1 минуту
                </Link>
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {heroFeatures.map((item) => (
                <div
                  key={item.text}
                  className="flex items-start gap-2.5 rounded-2xl bg-white/80 p-3 shadow-sm"
                >
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <item.icon className="size-4" />
                  </span>
                  <p className="text-xs font-bold leading-snug text-foreground/80">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
          <HeroVisual />
        </Container>
      </section>

      {/* PROMO CARDS */}
      <Container className="py-8 sm:py-12">
        <Stagger className="grid gap-4 md:grid-cols-3">
          {promoCards.map((card) => (
            <StaggerItem key={card.href}>
              <Link
                href={card.href}
                className={`group relative flex min-h-[220px] flex-col overflow-hidden rounded-[1.75rem] ${card.bg} p-6 transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-7`}
              >
                <div className="relative z-10 max-w-[70%] space-y-3">
                  <h3 className="text-xl font-extrabold leading-snug tracking-tight sm:text-2xl">
                    {card.title}
                  </h3>
                  <p className="text-sm font-medium leading-relaxed text-foreground/70">
                    {card.text}
                  </p>
                  <span className="inline-flex rounded-full bg-white px-4 py-2 text-sm font-extrabold text-foreground shadow-sm transition-colors group-hover:bg-accent group-hover:text-white">
                    {card.cta}
                  </span>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.image}
                  alt=""
                  className="absolute -bottom-4 -right-4 h-36 w-36 rounded-3xl object-cover shadow-md transition-transform duration-500 group-hover:scale-105 sm:h-40 sm:w-40"
                />
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      {/* POPULAR */}
      <Container className="py-8 sm:py-12">
        <FadeIn>
          <div className="mb-2 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">
                Хиты
              </p>
              <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Популярные наборы
              </h2>
            </div>
            <Button asChild variant="ghost" className="rounded-full font-bold text-accent">
              <Link href="/catalog">Смотреть все</Link>
            </Button>
          </div>
          <ProductSlider products={popular} />
        </FadeIn>
      </Container>

      {/* CONFIGURATOR */}
      <Container className="py-10 sm:py-14">
        <FadeIn>
          <div className="mb-8 max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">
              Конфигуратор
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Подобрать подарок за 1 минуту
            </h2>
            <p className="mt-3 text-base font-medium text-muted-foreground">
              Ответьте на несколько вопросов — покажем подходящие наборы и
              подготовим коммерческое предложение.
            </p>
          </div>
          <ConfiguratorWizard />
        </FadeIn>
      </Container>

      {/* WHY US */}
      <section className="bg-muted/60 py-14 sm:py-20">
        <Container>
          <FadeIn>
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div className="space-y-8">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">
                    Для бизнеса
                  </p>
                  <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Почему компании выбирают нас
                  </h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {whyUs.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-[1.5rem] bg-white p-5 shadow-sm transition-transform hover:-translate-y-1"
                    >
                      <span className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                        <item.icon className="size-5" />
                      </span>
                      <h3 className="text-base font-extrabold">{item.title}</h3>
                      <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative overflow-hidden rounded-[2rem] bg-white p-4 shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero-corporate.jpg"
                  alt="Корпоративный набор"
                  className="h-full min-h-[320px] w-full rounded-[1.5rem] object-cover"
                />
                <div className="absolute bottom-8 left-8 rounded-2xl bg-white/95 px-4 py-3 shadow-md">
                  <p className="text-xs font-bold text-muted-foreground">
                    Брендирование
                  </p>
                  <p className="font-extrabold text-accent">Your Logo</p>
                </div>
              </div>
            </div>
          </FadeIn>
        </Container>
      </section>

      {/* REVIEWS + FAQ */}
      <Container className="py-14 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr_1fr]">
          <FadeIn>
            <div className="h-full rounded-[1.75rem] bg-muted/70 p-7">
              <h2 className="text-2xl font-extrabold tracking-tight">
                Отзывы клиентов
              </h2>
              {review ? (
                <blockquote className="mt-6 space-y-5">
                  <div className="flex gap-1 text-accent">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="size-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-base font-medium leading-relaxed text-foreground/80">
                    «{review.text}»
                  </p>
                  <footer>
                    <p className="font-extrabold">{review.author}</p>
                    {review.company && (
                      <p className="text-sm font-medium text-muted-foreground">
                        {review.company}
                      </p>
                    )}
                  </footer>
                </blockquote>
              ) : (
                <p className="mt-6 text-muted-foreground">Скоро появятся отзывы</p>
              )}
              <Button
                asChild
                variant="ghost"
                className="mt-6 rounded-full px-0 font-bold text-accent"
              >
                <Link href="/reviews">Все отзывы</Link>
              </Button>
            </div>
          </FadeIn>

          <FadeIn delay={0.08}>
            <div className="relative hidden h-full min-h-[280px] overflow-hidden rounded-[1.75rem] lg:block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/products/nostalgia.jpg"
                alt=""
                className="h-full w-full object-cover"
              />
              <motion.div
                className="absolute right-6 top-6 flex size-14 items-center justify-center rounded-full bg-accent text-white shadow-lg"
                animate={reduce ? undefined : { scale: [1, 1.08, 1] }}
                transition={{ duration: 2.4, repeat: Infinity }}
              >
                <Heart className="size-6 fill-current" />
              </motion.div>
            </div>
          </FadeIn>

          <FadeIn delay={0.12}>
            <div className="h-full rounded-[1.75rem] border border-border bg-white p-7">
              <h2 className="text-2xl font-extrabold tracking-tight">
                Часто задаваемые вопросы
              </h2>
              <Accordion type="single" collapsible className="mt-4">
                {faqs.slice(0, 4).map((item) => (
                  <AccordionItem key={item.id} value={item.id}>
                    <AccordionTrigger className="text-left text-sm font-bold hover:no-underline">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm font-medium text-muted-foreground">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
              <Button asChild variant="ghost" className="mt-4 rounded-full px-0 font-bold text-accent">
                <Link href="/faq">Смотреть все вопросы</Link>
              </Button>
            </div>
          </FadeIn>
        </div>
      </Container>

      {/* BIG CTA */}
      <Container className="pb-8">
        <FadeIn>
          <section className="relative overflow-hidden rounded-[2rem] bg-promo-lilac px-6 py-12 sm:px-10 sm:py-14 lg:px-14">
            <div className="relative z-10 max-w-xl space-y-5">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Подберём идеальный набор для вашей компании
              </h2>
              <p className="text-base font-medium text-foreground/70">
                Оставьте заявку — поможем с бюджетом, наполнением и сроками.
              </p>
              <Button
                asChild
                variant="accent"
                size="lg"
                className="rounded-full px-8 font-extrabold shadow-[0_12px_30px_rgba(255,77,141,0.35)]"
              >
                <Link href="/configurator">Оставить заявку</Link>
              </Button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/constructor-hero.jpg"
              alt=""
              className="pointer-events-none absolute -right-8 bottom-0 hidden h-56 w-56 rounded-[1.5rem] object-cover shadow-xl md:block lg:right-10 lg:h-64 lg:w-64"
            />
          </section>
        </FadeIn>
      </Container>
    </div>
  );
}
