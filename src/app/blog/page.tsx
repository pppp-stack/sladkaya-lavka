import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { LeadMagnetForm } from "@/components/blog/lead-magnet-form";
import { formatDate } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Блог",
  description: "Статьи о сладостях 90-х, подарках и корпоративных наборах.",
};

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="space-y-10">
        <SectionHeading
          eyebrow="Блог"
          title="Истории и советы"
          description="О вкусах детства, корпоративных подарках и сборке идеального бокса."
        />

        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="space-y-8">
            {posts.length === 0 ? (
              <p className="text-muted-foreground">
                Пока нет опубликованных статей.
              </p>
            ) : (
              <div className="grid gap-8 md:grid-cols-2">
                {posts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/20"
                  >
                    <div className="relative aspect-[16/10] bg-gradient-to-br from-[#F7E8EC] to-[#E8C4B8]">
                      <Image
                        src={post.coverImage || "/images/placeholder.svg"}
                        alt={post.title}
                        fill
                        unoptimized
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-5">
                      {post.publishedAt && (
                        <time className="text-xs text-muted-foreground">
                          {formatDate(post.publishedAt)}
                        </time>
                      )}
                      <h2 className="font-display text-xl font-medium leading-snug tracking-tight group-hover:text-accent">
                        {post.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {post.excerpt}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <LeadMagnetForm source="blog-list-bottom" />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <LeadMagnetForm source="blog-sidebar" variant="sidebar" />
          </aside>
        </div>
      </Container>
    </div>
  );
}
