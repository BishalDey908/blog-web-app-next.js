import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { prepareArticleForRender } from '@/lib/content';
import { ArticleContent } from '@/components/blog/ArticleContent';
import { TableOfContents } from '@/components/blog/TableOfContents';
import { Badge } from '@/components/ui/Badge';

export const dynamic = 'force-dynamic';

export default async function AdminPostPreviewPage({ params }) {
  const { id } = await params;
  const post = await prisma.post.findUnique({
    where: { id },
    include: { author: true, category: true, featuredImage: true },
  });

  if (!post) notFound();

  const { html, tocItems } = prepareArticleForRender(post.contentHtml);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
        <span>
          <strong>EDITORIAL PREVIEW</strong> — Status: {post.status}
        </span>
        <span className="font-mono">/{post.slug}</span>
      </div>

      <article className="rounded-xl border border-border bg-surface p-6 sm:p-10">
        <div className="mb-4 flex items-center gap-2">
          {post.category && <Badge variant="accent">{post.category.name}</Badge>}
          <Badge variant="neutral">{post.difficulty}</Badge>
          <span className="font-mono text-xs text-ink-faint">{post.readingTimeMinutes} min read</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">{post.title}</h1>
        {post.subtitle && <p className="mt-2 text-base text-ink-muted">{post.subtitle}</p>}

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ArticleContent html={html} />
          </div>
          <aside className="lg:col-span-4">
            <TableOfContents items={tocItems} />
          </aside>
        </div>
      </article>
    </div>
  );
}
