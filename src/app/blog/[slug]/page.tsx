import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { LeadMagnetForm } from "@/components/blog/lead-magnet-form";
import { formatDate } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { slug, published: true },
  });
  if (!post) return { title: "Статья не найдена" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { slug, published: true },
  });
  if (!post) notFound();

  return (
    <article className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-8">
            <Button variant="ghost" asChild className="-ml-3">
              <Link href="/blog">← К блогу</Link>
            </Button>

            <header className="space-y-4">
              {post.publishedAt && (
                <time className="text-sm text-muted-foreground">
                  {formatDate(post.publishedAt)}
                </time>
              )}
              <h1 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
                {post.title}
              </h1>
              <p className="text-lg text-muted-foreground">{post.excerpt}</p>
            </header>

            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-gradient-to-br from-[#F7E8EC] to-[#E8C4B8]">
              <Image
                src={post.coverImage || "/images/placeholder.svg"}
                alt={post.title}
                fill
                unoptimized
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 768px"
                priority
              />
            </div>

            <div className="space-y-4 whitespace-pre-line text-base leading-relaxed text-foreground/90">
              {post.content}
            </div>

            <LeadMagnetForm source={`blog-post:${slug}`} />
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <LeadMagnetForm
              source={`blog-sidebar:${slug}`}
              variant="sidebar"
            />
          </aside>
        </div>
      </Container>
    </article>
  );
}
