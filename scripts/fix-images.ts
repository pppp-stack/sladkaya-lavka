import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();
const root = process.cwd();

function resolvePublic(url: string): string | null {
  if (!url?.startsWith("/")) return null;
  const filePath = path.join(root, "public", url.replace(/^\//, ""));
  if (fs.existsSync(filePath)) return url;

  if (url.endsWith(".jpg")) {
    const svg = url.replace(/\.jpg$/i, ".svg");
    if (fs.existsSync(path.join(root, "public", svg.replace(/^\//, "")))) {
      return svg;
    }
  }
  if (url.endsWith(".svg")) {
    const jpg = url.replace(/\.svg$/i, ".jpg");
    if (fs.existsSync(path.join(root, "public", jpg.replace(/^\//, "")))) {
      return jpg;
    }
  }
  return "/images/placeholder.svg";
}

async function main() {
  const sweets = await prisma.sweetItem.findMany();
  for (const sweet of sweets) {
    const next = resolvePublic(sweet.image ?? "");
    if (next && next !== sweet.image) {
      await prisma.sweetItem.update({
        where: { id: sweet.id },
        data: { image: next },
      });
      console.log(`sweet ${sweet.name}: ${sweet.image} -> ${next}`);
    } else {
      console.log(`sweet ${sweet.name}: ok ${sweet.image}`);
    }
  }

  const products = await prisma.product.findMany();
  for (const product of products) {
    const nextImages = product.images.map((img) => resolvePublic(img) ?? img);
    const changed = nextImages.some((img, i) => img !== product.images[i]);
    if (changed) {
      await prisma.product.update({
        where: { id: product.id },
        data: { images: nextImages },
      });
      console.log(`product ${product.slug}: ${product.images[0]} -> ${nextImages[0]}`);
    }
  }

  console.log("done");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
