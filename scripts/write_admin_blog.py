# -*- coding: utf-8 -*-
from pathlib import Path
ROOT = Path(r"C:\Users\RobotComp.ru\Receptions\sladkaya-lavka")
FILES = {}

FILES[r"src\components\admin\blog-form.tsx"] = r'''"use client";

import type { BlogPost } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createBlogPost, updateBlogPost } from "@/actions/admin";

type Props = { post?: BlogPost };

export function BlogForm({ post }: Props) {
  const action = post ? updateBlogPost.bind(null, post.id) : createBlogPost;

  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="title">Заголовок</Label>
          <Input id="title" name="title" required defaultValue={post?.title} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            name="slug"
            placeholder="авто из заголовка"
            defaultValue={post?.slug}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="coverImage">Обложка (URL)</Label>
          <Input
            id="coverImage"
            name="coverImage"
            defaultValue={post?.coverImage ?? ""}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="excerpt">Анонс</Label>
          <Textarea
            id="excerpt"
            name="excerpt"
            required
            defaultValue={post?.excerpt}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="content">Текст</Label>
          <Textarea
            id="content"
            name="content"
            required
            className="min-h-[240px]"
            defaultValue={post?.content}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="published"
          value="true"
          defaultChecked={!!post?.published}
          className="size-4 rounded border-border"
        />
        Опубликован
      </label>

      <Button type="submit">{post ? "Сохранить" : "Создать пост"}</Button>
    </form>
  );
}
'''

FILES[r"src\components\admin\blog-row-actions.tsx"] = r'''"use client";

import { useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteBlogPost, toggleBlogPublished } from "@/actions/admin";

type Props = { id: string; published: boolean };

export function BlogRowActions({ id, published }: Props) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={`/admin/blog/${id}/edit`}>Изменить</Link>
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={pending}
        onClick={() => {
          startTransition(async () => {
            try {
              await toggleBlogPublished(id);
              toast.success(published ? "Снят с публикации" : "Опубликован");
            } catch {
              toast.error("Не удалось изменить статус");
            }
          });
        }}
      >
        {published ? "Снять" : "Опубликовать"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={pending}
        className="text-accent hover:text-accent"
        onClick={() => {
          if (!confirm("Удалить пост?")) return;
          startTransition(async () => {
            try {
              await deleteBlogPost(id);
              toast.success("Пост удалён");
            } catch {
              toast.error("Не удалось удалить");
            }
          });
        }}
      >
        Удалить
      </Button>
    </div>
  );
}
'''

FILES[r"src\app\admin\blog\page.tsx"] = r'''import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BlogRowActions } from "@/components/admin/blog-row-actions";

export default async function AdminBlogPage() {
  const posts = await prisma.blogPost.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Блог</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Управление статьями и публикацией
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/blog/new">Новый пост</Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Заголовок</th>
                <th className="px-4 py-3 font-medium">Обновлён</th>
                <th className="px-4 py-3 font-medium">Статус</th>
                <th className="px-4 py-3 font-medium text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    Постов пока нет
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{post.title}</p>
                      <p className="text-xs text-muted-foreground">{post.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(post.updatedAt, "d MMM yyyy")}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={post.published ? "accent" : "secondary"}>
                        {post.published ? "Опубликован" : "Черновик"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <BlogRowActions id={post.id} published={post.published} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
'''

FILES[r"src\app\admin\blog\new\page.tsx"] = r'''import Link from "next/link";
import { BlogForm } from "@/components/admin/blog-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminNewBlogPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Новый пост</h1>
          <p className="mt-1 text-sm text-muted-foreground">Создание статьи блога</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/blog">Назад</Link>
        </Button>
      </div>
      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-lg">Материал</CardTitle>
        </CardHeader>
        <CardContent>
          <BlogForm />
        </CardContent>
      </Card>
    </div>
  );
}
'''

FILES[r"src\app\admin\blog\[id]\edit\page.tsx"] = r'''import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BlogForm } from "@/components/admin/blog-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = { params: Promise<{ id: string }> };

export default async function AdminEditBlogPage({ params }: Props) {
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Редактирование поста
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{post.title}</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/blog">Назад</Link>
        </Button>
      </div>
      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-lg">Материал</CardTitle>
        </CardHeader>
        <CardContent>
          <BlogForm post={post} />
        </CardContent>
      </Card>
    </div>
  );
}
'''

for rel, content in FILES.items():
    path = ROOT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")
    print("wrote", rel, path.stat().st_size)
