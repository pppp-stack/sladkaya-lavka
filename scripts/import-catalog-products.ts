/**
 * Upsert catalog products from scripts/imported-products.json
 * and attach all PRODUCT_CATEGORIES as tags.
 *
 * Usage: npx tsx --env-file=.env scripts/import-catalog-products.ts
 */
import { readFileSync } from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { PRODUCT_CATEGORIES } from "../src/lib/categories";

const prisma = new PrismaClient();

type ImportedProduct = {
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  composition: string[];
  price: number;
  images: string[];
  isCorporate: boolean;
  isKids: boolean;
  isPopular: boolean;
  isNew: boolean;
};

async function main() {
  const file = path.join(process.cwd(), "scripts/imported-products.json");
  const products = JSON.parse(readFileSync(file, "utf8")) as ImportedProduct[];
  const categories = [...PRODUCT_CATEGORIES];

  // Hide legacy demo assortment so the catalog shows the real products.
  const hide = await prisma.product.updateMany({
    where: {
      slug: { notIn: products.map((p) => p.slug) },
      isHidden: false,
    },
    data: { isHidden: true },
  });
  console.log(`Hidden legacy products: ${hide.count}`);

  for (const p of products) {
    const data = {
      name: p.name,
      shortDescription: p.shortDescription,
      description: p.description,
      composition: p.composition,
      price: p.price,
      oldPrice: null as number | null,
      images: p.images,
      tags: categories,
      isCorporate: p.isCorporate,
      isKids: p.isKids,
      isPopular: p.isPopular,
      isNew: p.isNew,
      isHidden: false,
      stock: 100,
    };

    const saved = await prisma.product.upsert({
      where: { slug: p.slug },
      create: { slug: p.slug, ...data },
      update: data,
    });
    console.log(`OK ${saved.name} (${saved.slug}) — ${saved.images.length} photos`);
  }

  console.log(`Categories attached to each product (${categories.length}):`);
  categories.forEach((c) => console.log(`  - ${c}`));
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
