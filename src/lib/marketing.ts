import { prisma } from "@/lib/prisma";

export async function getPublishedCases() {
  return prisma.clientCase.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getActivePromoBanner() {
  const now = new Date();
  return prisma.promoBanner.findFirst({
    where: {
      isActive: true,
      AND: [
        { OR: [{ publishAt: null }, { publishAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    },
    orderBy: { updatedAt: "desc" },
  });
}
