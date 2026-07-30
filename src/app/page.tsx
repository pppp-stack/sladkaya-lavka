import { getPopularProducts } from "@/actions/catalog";
import { productToCard } from "@/lib/product-card";
import { prisma } from "@/lib/prisma";
import { HomeContent } from "./home-content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [popular, reviews, faqs] = await Promise.all([
    getPopularProducts(8),
    prisma.review.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.faqItem.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
      take: 6,
    }),
  ]);

  return (
    <HomeContent
      popular={popular.map(productToCard)}
      reviews={reviews}
      faqs={faqs}
    />
  );
}
