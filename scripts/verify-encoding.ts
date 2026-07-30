import fs from "node:fs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const s = fs.readFileSync("prisma/seed.ts", "utf8");
const m = s.match(/name:\s*"([^"]+)"/);
console.log("seed first name:", m?.[1]);
console.log("seed has Ностальгия:", s.includes("Ностальгия"));
console.log("seed has mojibake:", s.includes("РќР°Р±РѕСЂ"));

const product = await prisma.product.findFirst({
  where: { slug: "nabor-nostalgia" },
});
console.log("db product:", product?.name);

const sweets = await prisma.sweetItem.findMany({
  select: { name: true, image: true },
  orderBy: { name: "asc" },
});
console.log(
  "sweets:",
  sweets.map((x) => `${x.name} | ${x.image}`),
);

await prisma.$disconnect();
