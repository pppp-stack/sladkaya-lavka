import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AccountOrders } from "./account-orders";
import { AccountProfile } from "./account-profile";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Личный кабинет",
};

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  NEW: "Новый",
  PROCESSING: "В работе",
  INVOICE_SENT: "Счёт отправлен",
  SHIPPED: "Отправлен",
  COMPLETED: "Завершён",
  CANCELLED: "Отменён",
};

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/account");
  }

  const [user, orders] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id } }),
    prisma.order.findMany({
      where: { userId: session.user.id },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  if (!user) redirect("/login");

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Кабинет"
            title={`Здравствуйте${user.name ? `, ${user.name}` : ""}`}
            description="История заказов, повтор покупок и профиль."
          />
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <Button type="submit" variant="outline">
              Выйти
            </Button>
          </form>
        </div>

        <Tabs defaultValue="orders">
          <TabsList>
            <TabsTrigger value="orders">Заказы</TabsTrigger>
            <TabsTrigger value="profile">Профиль</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-8">
            <AccountOrders
              orders={orders.map((o) => ({
                id: o.id,
                orderNumber: o.orderNumber,
                status: statusLabels[o.status] ?? o.status,
                total: o.total,
                createdAt: o.createdAt.toISOString(),
                items: o.items.map((item) => ({
                  productId: item.productId,
                  name:
                    item.customName ||
                    item.product?.name ||
                    "Позиция",
                  quantity: item.quantity,
                  price: item.price,
                  image:
                    item.product?.images?.[0] || "/images/placeholder.svg",
                  custom: item.customComposition
                    ? (item.customComposition as {
                        composition?: string[];
                        sweetItemIds?: string[];
                        note?: string;
                      })
                    : undefined,
                })),
              }))}
            />
          </TabsContent>

          <TabsContent value="profile" className="mt-8">
            <AccountProfile
              user={{
                name: user.name ?? "",
                email: user.email,
                phone: user.phone ?? "",
                company: user.company ?? "",
                inn: user.inn ?? "",
              }}
            />
          </TabsContent>
        </Tabs>
      </Container>
    </div>
  );
}
