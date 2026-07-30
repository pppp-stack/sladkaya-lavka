import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const byImage: Record<string, { name: string; description: string; category: string }> = {
  "/sweets/belochka.svg": {
    name: "Конфеты «Белочка»",
    description: "Классические конфеты с ореховой начинкой",
    category: "конфеты",
  },
  "/sweets/kis-kis.svg": {
    name: "Ириски «Кис-кис»",
    description: "Мягкие сливочные ириски",
    category: "ириски",
  },
  "/sweets/love-is.svg": {
    name: "Жевательная резинка «Love is...»",
    description: "Легендарная жвачка с вкладышем",
    category: "жвачка",
  },
  "/sweets/barbaris.svg": {
    name: "Леденцы «Барбарис»",
    description: "Традиционные леденцы с кислинкой",
    category: "леденцы",
  },
  "/sweets/alenka.svg": {
    name: "Шоколад «Алёнка»",
    description: "Молочная плитка в ретро-обёртке",
    category: "шоколад",
  },
  "/sweets/marmelad.svg": {
    name: "Мармелад «Дольки»",
    description: "Фруктовые дольки в сахаре",
    category: "мармелад",
  },
  "/sweets/yubileynoe.svg": {
    name: "Печенье «Юбилейное»",
    description: "Хрустящее сдобное печенье",
    category: "печенье",
  },
  "/sweets/halva.svg": {
    name: "Халва подсолнечная",
    description: "Классическая халва брусочками",
    category: "халва",
  },
  "/sweets/artek.svg": {
    name: "Вафли «Артек»",
    description: "Тонкие вафли с начинкой",
    category: "вафли",
  },
  "/sweets/duchesse.svg": {
    name: "Карамель «Дюшес»",
    description: "Грушевая карамель в обёртке",
    category: "карамель",
  },
  "/sweets/zephyr.svg": {
    name: "Зефир ягодный",
    description: "Нежный зефир с ягодным вкусом",
    category: "зефир",
  },
  "/sweets/kozinak.svg": {
    name: "Козинак кунжутный",
    description: "Хрустящий козинак из кунжута",
    category: "козинак",
  },
};

async function main() {
  const sweets = await prisma.sweetItem.findMany();
  for (const sweet of sweets) {
    const meta = sweet.image ? byImage[sweet.image] : null;
    if (!meta) continue;
    await prisma.sweetItem.update({
      where: { id: sweet.id },
      data: meta,
    });
    console.log("fixed", meta.name);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
