import Link from "next/link";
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
