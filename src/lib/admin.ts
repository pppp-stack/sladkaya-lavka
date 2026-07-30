import { auth } from "@/lib/auth";

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Доступ запрещён");
  }
  return session;
}

export {
  ORDER_STATUS_LABELS,
  LEAD_TYPE_LABELS,
  slugify,
} from "@/lib/admin-labels";
