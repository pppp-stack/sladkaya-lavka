import Link from "next/link";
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
