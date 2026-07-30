import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const sweets = await prisma.sweetItem.findMany({ orderBy: { name: "asc" } });
  console.log("before", sweets.length);

  // Keep one row per image path; prefer readable Cyrillic names
  const byImage = new Map<string, typeof sweets>();
  for (const s of sweets) {
    const key = s.image ?? s.id;
    const list = byImage.get(key) ?? [];
    list.push(s);
    byImage.set(key, list);
  }

  const toDelete: string[] = [];
  for (const [, list] of byImage) {
    if (list.length <= 1) continue;
    // Prefer name that contains Cyrillic letters
    const sorted = [...list].sort((a, b) => {
      const aCyr = /[А-Яа-яЁё]/.test(a.name) ? 1 : 0;
      const bCyr = /[А-Яа-яЁё]/.test(b.name) ? 1 : 0;
      return bCyr - aCyr;
    });
    for (const dup of sorted.slice(1)) toDelete.push(dup.id);
  }

  if (toDelete.length) {
    await prisma.sweetItem.deleteMany({ where: { id: { in: toDelete } } });
  }

  const after = await prisma.sweetItem.count();
  console.log("deleted", toDelete.length, "after", after);
  const left = await prisma.sweetItem.findMany({
    select: { name: true, image: true },
    orderBy: { name: "asc" },
  });
  console.log(JSON.stringify(left, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
