"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PromoBannerBar } from "@/components/layout/promo-banner-bar";

type SiteShellProps = {
  children: React.ReactNode;
  promoBanner?: { id: string; text: string } | null;
};

export function SiteShell({ children, promoBanner }: SiteShellProps) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      {promoBanner ? (
        <PromoBannerBar id={promoBanner.id} text={promoBanner.text} />
      ) : null}
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
