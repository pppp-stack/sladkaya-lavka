import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { Toaster } from "sonner";
import { SiteShell } from "@/components/layout/site-shell";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body
        className={`${nunito.variable} flex min-h-screen flex-col font-sans antialiased`}
      >
        <SiteShell>{children}</SiteShell>
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{ className: "font-sans" }}
        />
      </body>
    </html>
  );
}
