"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { createOrder } from "@/actions/orders";

type ClientTypeTab = "INDIVIDUAL" | "LEGAL";

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const totalPrice = useCartStore((s) => s.totalPrice);
  const clearCart = useCartStore((s) => s.clearCart);
  const [mounted, setMounted] = React.useState(false);
  const [clientType, setClientType] = React.useState<ClientTypeTab>("INDIVIDUAL");
  const [pending, setPending] = React.useState(false);
  const [orderNumber, setOrderNumber] = React.useState<string | null>(null);

  React.useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="pb-24 pt-12 sm:pt-16">
        <Container>
          <SectionHeading title="Оформление заказа" description="Загрузка…" />
        </Container>
      </div>
    );
  }

  if (orderNumber) {
    return (
      <div className="pb-24 pt-12 sm:pt-16">
        <Container size="narrow" className="space-y-8 text-center">
          <SectionHeading
            align="center"
            eyebrow="Готово"
            title="Заказ принят"
            description={`Номер заказа: ${orderNumber}. Мы свяжемся с вами для подтверждения.`}
          />
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="accent" asChild>
              <Link href="/catalog">В каталог</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/account">Личный кабинет</Link>
            </Button>
          </div>
        </Container>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="pb-24 pt-12 sm:pt-16">
        <Container size="narrow" className="space-y-6 text-center">
          <SectionHeading
            align="center"
            title="Корзина пуста"
            description="Добавьте наборы, чтобы оформить заказ."
          />
          <Button variant="accent" asChild>
            <Link href="/catalog">Перейти в каталог</Link>
          </Button>
        </Container>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    try {
      const result = await createOrder({
        clientType,
        name: String(form.get("name") || ""),
        phone: String(form.get("phone") || ""),
        email: String(form.get("email") || ""),
        company: String(form.get("company") || "") || null,
        inn: String(form.get("inn") || "") || null,
        comment: String(form.get("comment") || "") || null,
        items: items.map((item) => ({
          productId: item.custom ? null : item.productId,
          customName: item.custom ? item.name : null,
          customComposition: item.custom ?? null,
          quantity: item.quantity,
          price: item.price,
          name: item.name,
        })),
      });

      if (result.success) {
        clearCart();
        setOrderNumber(result.orderNumber);
        toast.success(`Заказ ${result.orderNumber} оформлен`);
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-10">
        <SectionHeading
          eyebrow="Оформление"
          title="Оформление заказа"
          description="Укажите контакты — для юрлиц сразу подготовим счёт."
        />

        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <form onSubmit={onSubmit} className="space-y-8">
            <Tabs
              value={clientType}
              onValueChange={(v) => setClientType(v as ClientTypeTab)}
            >
              <TabsList>
                <TabsTrigger value="INDIVIDUAL">Физлицо</TabsTrigger>
                <TabsTrigger value="LEGAL">Юрлицо</TabsTrigger>
              </TabsList>

              <TabsContent value="INDIVIDUAL" className="space-y-4">
                <Field id="name" label="Имя" required />
                <Field id="phone" label="Телефон" required />
                <Field id="email" label="Email" type="email" required />
                <div className="space-y-2">
                  <Label htmlFor="comment">Комментарий</Label>
                  <Textarea id="comment" name="comment" rows={3} />
                </div>
              </TabsContent>

              <TabsContent value="LEGAL" className="space-y-4">
                <Field id="company" label="Компания" required />
                <Field id="inn" label="ИНН" required />
                <Field id="name" label="Контактное лицо" required />
                <Field id="phone" label="Телефон" required />
                <Field id="email" label="Email" type="email" required />
                <div className="space-y-2">
                  <Label htmlFor="comment-legal">Комментарий</Label>
                  <Textarea id="comment-legal" name="comment" rows={3} />
                </div>
              </TabsContent>
            </Tabs>

            <Button type="submit" variant="accent" size="lg" disabled={pending}>
              {pending ? "Отправляем…" : "Подтвердить заказ"}
            </Button>
          </form>

          <aside className="h-fit space-y-4 rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-medium">Ваш заказ</h2>
            <ul className="space-y-3 text-sm">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.name}`}
                  className="flex justify-between gap-3"
                >
                  <span className="text-muted-foreground">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="shrink-0 font-medium">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-t border-border pt-4">
              <span>Итого</span>
              <span className="font-display text-xl font-medium">
                {formatPrice(totalPrice())}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => router.push("/cart")}
            >
              Изменить корзину
            </Button>
          </aside>
        </div>
      </Container>
    </div>
  );
}

function Field({
  id,
  label,
  type = "text",
  required,
}: {
  id: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} type={type} required={required} />
    </div>
  );
}
