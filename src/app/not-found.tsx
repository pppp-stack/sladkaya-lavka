import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="text-sm uppercase tracking-[0.2em] text-accent">404</p>
      <h1 className="mt-4 font-display text-4xl font-medium tracking-tight">
        Страница не найдена
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Такой страницы нет. Вернитесь на главную или откройте каталог.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button variant="accent" asChild>
          <Link href="/">На главную</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/catalog">Каталог</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/konstruktor">Конструктор</Link>
        </Button>
      </div>
    </Container>
  );
}
