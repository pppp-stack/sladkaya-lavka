"use client";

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
