import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@sladkaya-lavka.ru";
  const password = "Admin123!";
  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: Role.ADMIN, name: "Администратор" },
    create: {
      email,
      passwordHash,
      role: Role.ADMIN,
      name: "Администратор",
    },
  });

  const passwordOk = await bcrypt.compare(password, user.passwordHash!);
  console.log(
    JSON.stringify({
      email: user.email,
      role: user.role,
      passwordOk,
    }),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
