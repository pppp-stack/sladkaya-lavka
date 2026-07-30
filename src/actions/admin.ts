"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { OrderStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import ExcelJS from "exceljs";
import path from "path";
import fs from "fs/promises";
import { prisma } from "@/lib/prisma";
import { requireAdmin, slugify, ORDER_STATUS_LABELS } from "@/lib/admin";
import { signOut } from "@/lib/auth";

const productSchema = z.object({
  name: z.string().min(1, "РЈРєР°Р¶РёС‚Рµ РЅР°Р·РІР°РЅРёРµ"),
  slug: z.string().optional(),
  shortDescription: z.string().min(1, "РЈРєР°Р¶РёС‚Рµ РєСЂР°С‚РєРѕРµ РѕРїРёСЃР°РЅРёРµ"),
  description: z.string().min(1, "РЈРєР°Р¶РёС‚Рµ РѕРїРёСЃР°РЅРёРµ"),
  composition: z.string().optional(),
  price: z.coerce.number().int().min(0),
  oldPrice: z.coerce.number().int().min(0).optional().nullable(),
  images: z.string().optional(),
  tags: z.string().optional(),
  isCorporate: z.coerce.boolean().optional(),
  isKids: z.coerce.boolean().optional(),
  isPopular: z.coerce.boolean().optional(),
  isNew: z.coerce.boolean().optional(),
  isHidden: z.coerce.boolean().optional(),
  stock: z.coerce.number().int().min(0).default(100),
});

function parseList(value: string | undefined): string[] {
  if (!value?.trim()) return [];
  return value
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function formBool(formData: FormData, key: string): boolean {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function parseProductForm(formData: FormData) {
  const oldPriceRaw = formData.get("oldPrice");
  return productSchema.parse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    shortDescription: formData.get("shortDescription"),
    description: formData.get("description"),
    composition: formData.get("composition") || undefined,
    price: formData.get("price"),
    oldPrice: oldPriceRaw === "" || oldPriceRaw == null ? null : oldPriceRaw,
    images: formData.get("images") || undefined,
    tags: formData.get("tags") || undefined,
    isCorporate: formBool(formData, "isCorporate"),
    isKids: formBool(formData, "isKids"),
    isPopular: formBool(formData, "isPopular"),
    isNew: formBool(formData, "isNew"),
    isHidden: formBool(formData, "isHidden"),
    stock: formData.get("stock") ?? 100,
  });
}

async function uniqueProductSlug(base: string, excludeId?: string) {
  const slug = base || "product";
  let i = 0;
  while (true) {
    const candidate = i === 0 ? slug : `${slug}-${i}`;
    const existing = await prisma.product.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) return candidate;
    i += 1;
  }
}

export async function createProduct(formData: FormData) {
  await requireAdmin();
  const data = parseProductForm(formData);
  const baseSlug = data.slug?.trim() ? slugify(data.slug) : slugify(data.name);
  const slug = await uniqueProductSlug(baseSlug);

  await prisma.product.create({
    data: {
      name: data.name,
      slug,
      shortDescription: data.shortDescription,
      description: data.description,
      composition: parseList(data.composition),
      price: data.price,
      oldPrice: data.oldPrice || null,
      images: parseList(data.images),
      tags: parseList(data.tags),
      isCorporate: !!data.isCorporate,
      isKids: !!data.isKids,
      isPopular: !!data.isPopular,
      isNew: !!data.isNew,
      isHidden: !!data.isHidden,
      stock: data.stock,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/admin");
  redirect("/admin/products");
}

export async function updateProduct(id: string, formData: FormData) {
  await requireAdmin();
  const data = parseProductForm(formData);
  const baseSlug = data.slug?.trim() ? slugify(data.slug) : slugify(data.name);
  const slug = await uniqueProductSlug(baseSlug, id);

  await prisma.product.update({
    where: { id },
    data: {
      name: data.name,
      slug,
      shortDescription: data.shortDescription,
      description: data.description,
      composition: parseList(data.composition),
      price: data.price,
      oldPrice: data.oldPrice || null,
      images: parseList(data.images),
      tags: parseList(data.tags),
      isCorporate: !!data.isCorporate,
      isKids: !!data.isKids,
      isPopular: !!data.isPopular,
      isNew: !!data.isNew,
      isHidden: !!data.isHidden,
      stock: data.stock,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}/edit`);
  revalidatePath("/admin");
  redirect("/admin/products");
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  revalidatePath("/admin");
}

export async function toggleProductHidden(id: string) {
  await requireAdmin();
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new Error("РўРѕРІР°СЂ РЅРµ РЅР°Р№РґРµРЅ");
  await prisma.product.update({
    where: { id },
    data: { isHidden: !product.isHidden },
  });
  revalidatePath("/admin/products");
  revalidatePath("/admin");
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  await requireAdmin();
  if (!Object.values(OrderStatus).includes(status)) {
    throw new Error("РќРµРєРѕСЂСЂРµРєС‚РЅС‹Р№ СЃС‚Р°С‚СѓСЃ");
  }
  await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin");
  revalidatePath("/admin/analytics");
}

export async function updateOrderComment(orderId: string, formData: FormData) {
  await requireAdmin();
  const adminComment = String(formData.get("adminComment") ?? "").trim() || null;
  await prisma.order.update({
    where: { id: orderId },
    data: { adminComment },
  });
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
}

export async function exportOrdersExcel(status?: OrderStatus | "ALL") {
  await requireAdmin();

  const where: Prisma.OrderWhereInput =
    status && status !== "ALL" ? { status } : {};

  const orders = await prisma.order.findMany({
    where,
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "РЎР»Р°РґРєР°СЏ Р»Р°РІРєР°";
  const sheet = workbook.addWorksheet("Р—Р°РєР°Р·С‹");

  sheet.columns = [
    { header: "РќРѕРјРµСЂ", key: "orderNumber", width: 18 },
    { header: "Р”Р°С‚Р°", key: "createdAt", width: 18 },
    { header: "РЎС‚Р°С‚СѓСЃ", key: "status", width: 16 },
    { header: "РљР»РёРµРЅС‚", key: "name", width: 22 },
    { header: "РўРµР»РµС„РѕРЅ", key: "phone", width: 16 },
    { header: "Email", key: "email", width: 24 },
    { header: "РљРѕРјРїР°РЅРёСЏ", key: "company", width: 22 },
    { header: "РРќРќ", key: "inn", width: 14 },
    { header: "РЎСѓРјРјР°", key: "total", width: 12 },
    { header: "РџРѕР·РёС†РёРё", key: "items", width: 40 },
    { header: "РљРѕРјРјРµРЅС‚Р°СЂРёР№", key: "comment", width: 30 },
    { header: "РљРѕРјРјРµРЅС‚Р°СЂРёР№ Р°РґРјРёРЅР°", key: "adminComment", width: 30 },
  ];

  sheet.getRow(1).font = { bold: true };

  for (const order of orders) {
    sheet.addRow({
      orderNumber: order.orderNumber,
      createdAt: order.createdAt.toLocaleString("ru-RU"),
      status: ORDER_STATUS_LABELS[order.status],
      name: order.name,
      phone: order.phone,
      email: order.email,
      company: order.company ?? "",
      inn: order.inn ?? "",
      total: order.total,
      items: order.items
        .map((i) => `${i.customName ?? i.productId ?? "РїРѕР·РёС†РёСЏ"} Г— ${i.quantity}`)
        .join("; "),
      comment: order.comment ?? "",
      adminComment: order.adminComment ?? "",
    });
  }

  const exportsDir = path.join(process.cwd(), "public", "exports");
  await fs.mkdir(exportsDir, { recursive: true });
  const filename = `orders-${Date.now()}.xlsx`;
  const filePath = path.join(exportsDir, filename);
  await workbook.xlsx.writeFile(filePath);

  return { filename, url: `/exports/${filename}` };
}

export async function markLeadProcessed(id: string) {
  await requireAdmin();
  await prisma.lead.update({
    where: { id },
    data: { status: "PROCESSED" },
  });
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
  revalidatePath("/admin/analytics");
}

const blogSchema = z.object({
  title: z.string().min(1, "РЈРєР°Р¶РёС‚Рµ Р·Р°РіРѕР»РѕРІРѕРє"),
  slug: z.string().optional(),
  excerpt: z.string().min(1, "РЈРєР°Р¶РёС‚Рµ Р°РЅРѕРЅСЃ"),
  content: z.string().min(1, "РЈРєР°Р¶РёС‚Рµ С‚РµРєСЃС‚"),
  coverImage: z.string().optional().nullable(),
  published: z.coerce.boolean().optional(),
});

function parseBlogForm(formData: FormData) {
  return blogSchema.parse({
    title: formData.get("title"),
    slug: formData.get("slug") || undefined,
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    coverImage: formData.get("coverImage") || null,
    published: formBool(formData, "published"),
  });
}

async function uniqueBlogSlug(base: string, excludeId?: string) {
  const slug = base || "post";
  let i = 0;
  while (true) {
    const candidate = i === 0 ? slug : `${slug}-${i}`;
    const existing = await prisma.blogPost.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) return candidate;
    i += 1;
  }
}

export async function createBlogPost(formData: FormData) {
  await requireAdmin();
  const data = parseBlogForm(formData);
  const baseSlug = data.slug?.trim() ? slugify(data.slug) : slugify(data.title);
  const slug = await uniqueBlogSlug(baseSlug);
  const published = !!data.published;

  await prisma.blogPost.create({
    data: {
      title: data.title,
      slug,
      excerpt: data.excerpt,
      content: data.content,
      coverImage: data.coverImage || null,
      published,
      publishedAt: published ? new Date() : null,
    },
  });

  revalidatePath("/admin/blog");
  redirect("/admin/blog");
}

export async function updateBlogPost(id: string, formData: FormData) {
  await requireAdmin();
  const data = parseBlogForm(formData);
  const baseSlug = data.slug?.trim() ? slugify(data.slug) : slugify(data.title);
  const slug = await uniqueBlogSlug(baseSlug, id);
  const published = !!data.published;

  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) throw new Error("РџРѕСЃС‚ РЅРµ РЅР°Р№РґРµРЅ");

  await prisma.blogPost.update({
    where: { id },
    data: {
      title: data.title,
      slug,
      excerpt: data.excerpt,
      content: data.content,
      coverImage: data.coverImage || null,
      published,
      publishedAt: published ? existing.publishedAt ?? new Date() : null,
    },
  });

  revalidatePath("/admin/blog");
  revalidatePath(`/admin/blog/${id}/edit`);
  redirect("/admin/blog");
}

export async function deleteBlogPost(id: string) {
  await requireAdmin();
  await prisma.blogPost.delete({ where: { id } });
  revalidatePath("/admin/blog");
}

export async function toggleBlogPublished(id: string) {
  await requireAdmin();
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) throw new Error("РџРѕСЃС‚ РЅРµ РЅР°Р№РґРµРЅ");
  const published = !post.published;
  await prisma.blogPost.update({
    where: { id },
    data: {
      published,
      publishedAt: published ? post.publishedAt ?? new Date() : null,
    },
  });
  revalidatePath("/admin/blog");
}

export async function getAnalytics() {
  await requireAdmin();

  const [
    ordersCount,
    revenueAgg,
    leadsTotal,
    corporateLeads,
    configuratorLeads,
    popularProducts,
  ] = await Promise.all([
    prisma.order.count({
      where: { status: { not: "CANCELLED" } },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { not: "CANCELLED" } },
    }),
    prisma.lead.count(),
    prisma.lead.count({ where: { type: "CORPORATE" } }),
    prisma.quizLead.count(),
    prisma.orderItem.groupBy({
      by: ["productId"],
      where: { productId: { not: null } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 10,
    }),
  ]);

  const productIds = popularProducts
    .map((p) => p.productId)
    .filter((id): id is string => !!id);

  const products = productIds.length
    ? await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, name: true, slug: true, price: true, images: true },
      })
    : [];

  const productMap = new Map(products.map((p) => [p.id, p]));

  const popular = popularProducts
    .filter((p) => p.productId)
    .map((p) => ({
      product: productMap.get(p.productId!),
      quantity: p._sum.quantity ?? 0,
    }))
    .filter((p) => p.product);

  const totalLeads = leadsTotal + configuratorLeads;
  const quizConversion =
    totalLeads > 0
      ? Math.round((configuratorLeads / totalLeads) * 1000) / 10
      : 0;

  return {
    ordersCount,
    totalRevenue: revenueAgg._sum.total ?? 0,
    leadsTotal: totalLeads,
    quizLeads: configuratorLeads,
    corporateLeads,
    quizConversion,
    popularProducts: popular,
  };
}

export async function getDashboardStats() {
  await requireAdmin();

  const [ordersCount, revenueAgg, leadsNew, popular] = await Promise.all([
    prisma.order.count({ where: { status: { not: "CANCELLED" } } }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { not: "CANCELLED" } },
    }),
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.product.findMany({
      where: { isPopular: true, isHidden: false },
      take: 5,
      orderBy: { updatedAt: "desc" },
      select: { id: true, name: true, price: true, stock: true },
    }),
  ]);

  return {
    ordersCount,
    totalRevenue: revenueAgg._sum.total ?? 0,
    leadsNew,
    popularProducts: popular,
  };
}

export async function adminLogout() {
  await signOut({ redirectTo: "/login" });
}
