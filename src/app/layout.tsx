import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { Toaster } from "sonner";
import { SiteShell } from "@/components/layout/site-shell";
import { getActivePromoBanner } from "@/lib/marketing";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "cyrillic"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Сладкая лавка — сладости из 90-х",
    template: "%s · Сладкая лавка",
  },
  description:
    "Подарочные наборы со сладостями из 90-х для сотрудников, клиентов и друзей. Корпоративные заказы по всей России.",
  openGraph: {
    title: "Сладкая лавка",
    description:
      "Подарочные наборы со вкусом детства. Ностальгия, которая объединяет поколения.",
    locale: "ru_RU",
    type: "website",
    siteName: "Сладкая лавка",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const raw = process.env.NEXT_PUBLIC_SITE_THEME;
  const theme = raw === "apple" || raw === "dark" ? "apple" : "light";

  let promoBanner: { id: string; text: string } | null = null;
  try {
    const banner = await getActivePromoBanner();
    if (banner) promoBanner = { id: banner.id, text: banner.text };
  } catch {
    promoBanner = null;
  }

  return (
    <html lang="ru" data-theme={theme}>
      <body
        className={`${nunito.variable} flex min-h-screen flex-col bg-background font-sans text-foreground antialiased`}
      >
        <SiteShell promoBanner={promoBanner}>{children}</SiteShell>
        <Toaster
          position="top-right"
          richColors
          theme="light"
          closeButton
          toastOptions={{ className: "font-sans" }}
        />
      </body>
    </html>
  );
}
