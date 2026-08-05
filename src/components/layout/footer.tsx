import Link from "next/link";
import { Candy } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Separator } from "@/components/ui/separator";

const footerLinks = [
  {
    title: "Каталог",
    links: [
      { href: "/catalog", label: "Все наборы" },
      { href: "/configurator", label: "Конфигуратор" },
      { href: "/konstruktor", label: "Конструктор" },
    ],
  },
  {
    title: "Компания",
    links: [
      { href: "/about", label: "О компании" },
      { href: "/corporate", label: "Корпоративным" },
      { href: "/cases", label: "Кейсы" },
      { href: "/reviews", label: "Отзывы" },
      { href: "/blog", label: "Блог" },
      { href: "/contacts", label: "Контакты" },
    ],
  },
  {
    title: "Покупателям",
    links: [
      { href: "/delivery", label: "Доставка и оплата" },
      { href: "/faq", label: "FAQ" },
      { href: "/account", label: "Личный кабинет" },
      { href: "/privacy", label: "Конфиденциальность" },
      { href: "/terms", label: "Соглашение" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-muted/50">
      <Container className="py-14 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2fr]">
          <div className="max-w-sm space-y-4">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                <Candy className="size-5" />
              </span>
              <span className="text-xl font-extrabold tracking-tight">
                Сладкая лавка
              </span>
            </Link>
            <p className="text-sm font-medium leading-relaxed text-muted-foreground">
              Подарочные наборы со сладостями из 90-х для сотрудников, клиентов
              и друзей. Доставка по всей России.
            </p>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {footerLinks.map((group) => (
              <div key={group.title} className="space-y-4">
                <h3 className="text-sm font-extrabold text-foreground">
                  {group.title}
                </h3>
                <ul className="space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm font-medium text-muted-foreground transition-colors hover:text-accent"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <Separator className="my-10" />

        <div className="flex flex-col gap-4 text-sm font-medium text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p>
              <a
                href="mailto:aleksey.the.first@gmail.com"
                className="transition-colors hover:text-accent"
              >
                aleksey.the.first@gmail.com
              </a>
            </p>
            <p>
              <a
                href="tel:+78001234567"
                className="transition-colors hover:text-accent"
              >
                +7 (800) 123-45-67
              </a>
            </p>
          </div>
          <p>© {new Date().getFullYear()} Сладкая лавка</p>
        </div>
      </Container>
    </footer>
  );
}
