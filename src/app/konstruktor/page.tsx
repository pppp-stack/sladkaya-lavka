import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { ConstructorClient } from "./constructor-client";

export const metadata: Metadata = {
  title: "Конструктор набора",
  description: "Соберите свой сладкий набор из отдельных позиций.",
};

export const dynamic = "force-dynamic";

function resolveImage(url: string | null | undefined): string {
  const fallback = "/images/placeholder.svg";
  if (!url) return fallback;

  const candidates = [
    url,
    url.replace(/\.jpg$/i, ".svg"),
    url.replace(/\.svg$/i, ".jpg"),
    url.replace(/\.png$/i, ".svg"),
  ];

  for (const candidate of candidates) {
    const filePath = path.join(
      process.cwd(),
      "public",
      candidate.replace(/^\//, ""),
    );
    if (fs.existsSync(filePath)) return candidate;
  }

  return fallback;
}

export default async function ConstructorPage() {
  const sweets = await prisma.sweetItem.findMany({
    where: { isAvailable: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  const normalized = sweets.map((item) => ({
    ...item,
    image: resolveImage(item.image),
  }));

  return <ConstructorClient sweets={normalized} />;
}
