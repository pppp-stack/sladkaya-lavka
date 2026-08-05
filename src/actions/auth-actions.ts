"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { auth, signIn } from "@/lib/auth";
import { AuthError } from "next-auth";

const registerSchema = z.object({
  name: z.string().min(2, "Укажите имя"),
  email: z.string().email("Некорректный email"),
  phone: z.string().optional(),
  password: z.string().min(6, "Пароль не менее 6 символов"),
});

const profileSchema = z.object({
  name: z.string().min(2, "Укажите имя"),
  phone: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  inn: z.string().optional().nullable(),
});

const loginSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z.string().min(6, "Пароль не менее 6 символов"),
});

export type AuthActionResult =
  | { success: true }
  | { success: false; error: string };

export async function registerUser(
  input: z.infer<typeof registerSchema>,
): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Проверьте данные",
    };
  }

  const { name, email, phone, password } = parsed.data;
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });
  if (existing) {
    return { success: false, error: "Пользователь с таким email уже есть" };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || null,
      passwordHash,
    },
  });

  try {
    await signIn("credentials", {
      email: normalizedEmail,
      password,
      redirect: false,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return {
        success: true,
      };
    }
    throw err;
  }

  return { success: true };
}

export async function loginUser(
  input: z.infer<typeof loginSchema>,
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Проверьте данные",
    };
  }

  try {
    const result = await signIn("credentials", {
      email: parsed.data.email.trim().toLowerCase(),
      password: parsed.data.password,
      redirect: false,
    });

    if (result && typeof result === "object" && "error" in result && result.error) {
      return { success: false, error: "Неверный email или пароль" };
    }

    return { success: true };
  } catch (err) {
    if (err instanceof AuthError) {
      return { success: false, error: "Неверный email или пароль" };
    }
    // Auth.js / Next.js могут бросить redirect — для redirect:false это всё равно успех
    const digest =
      err && typeof err === "object" && "digest" in err
        ? String((err as { digest?: unknown }).digest)
        : "";
    if (digest.startsWith("NEXT_REDIRECT")) {
      return { success: true };
    }
    throw err;
  }
}

export async function updateProfile(
  input: z.infer<typeof profileSchema>,
): Promise<AuthActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Необходима авторизация" };
  }

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Проверьте данные",
    };
  }

  const data = parsed.data;

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: data.name.trim(),
      phone: data.phone?.trim() || null,
      company: data.company?.trim() || null,
      inn: data.inn?.trim() || null,
    },
  });

  return { success: true };
}
