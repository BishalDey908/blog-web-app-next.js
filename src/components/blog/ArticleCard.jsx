import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn, formatDate } from '@/lib/utils';

export const DIFFICULTY_META = {
  BEGINNER: { label: 'Foundations', variant: 'success' },
  INTERMEDIATE: { label: 'Intermediate', variant: 'neutral' },
  ADVANCED: { label: 'Advanced', variant: 'warning' },
  RESEARCH: { label: 'Research', variant: 'cyan' },
};

const FALLBACK_IMAGES = [
  '/images/editorial/article-ssrf.webp',
  '/images/editorial/article-oauth.webp',
  '/images/editorial/article-ebpf.webp',
];

export function resolveArticleImage(post, fallbackIndex = 0) {
  return (
    post?.featuredImage?.secureUrl ||
    post?.featuredImage?.url ||
    FALLBACK_IMAGES[fallbackIndex % FALLBACK_IMAGES.length]
  );
}

export function ArticleCard({ post, variant = 'grid', fallbackIndex = 0, className }) {
  if (!post) return null;

  const diff = DIFFICULTY_META[post.difficulty] || DIFFICULTY_META.INTERMEDIATE;
  const imageUrl = resolveArticleImage(post, fallbackIndex);

  if (variant === 'compact') {
    return (
      <article className={cn('group flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0', className)}>
        <Link
          href={`/blog/${post.slug}`}
          className="relative h-16 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-subtle"
        >
          <Image
            src={imageUrl}
            alt={post.featuredImage?.altText || post.title}
            fill
            sizes="80px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="min-w-0 flex-1">
          {post.category && (
            <Link
              href={`/category/${post.category.slug}`}
              className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-signal hover:underline"
            >
              {post.category.name}
            </Link>
          )}
          <h4 className="font-display line-clamp-2 text-[13.5px] font-semibold leading-snug tracking-[-0.01em] text-ink transition-colors group-hover:text-accent">
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h4>
          <p className="mt-1 font-mono text-[10px] text-ink-faint">
            {post.readingTimeMinutes || 1} min read
          </p>
        </div>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article
        className={cn(
          'editorial-card-hover group grid overflow-hidden rounded-xl border border-border bg-surface sm:grid-cols-12',
          className
        )}
      >
        <Link
          href={`/blog/${post.slug}`}
          className="relative block aspect-[16/10] overflow-hidden bg-slate-900 sm:col-span-5 sm:aspect-auto sm:min-h-[220px]"
        >
          <Image
            src={imageUrl}
            alt={post.featuredImage?.altText || post.title}
            fill
            sizes="(max-width: 640px) 100vw, 340px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-tr from-[#070b14]/45 via-transparent to-transparent"
          />
        </Link>

        <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {post.category && (
                <Link href={`/category/${post.category.slug}`}>
                  <Badge variant="accent">{post.category.name}</Badge>
                </Link>
              )}
              <Badge variant={diff.variant}>{diff.label}</Badge>
            </div>

            <h3 className="font-display text-xl font-bold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">
              <Link href={`/blog/${post.slug}`} className="inline-flex items-start gap-1">
                <span>{post.title}</span>
              </Link>
            </h3>

            {post.excerpt && (
              <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-relaxed text-ink-muted">
                {post.excerpt}
              </p>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border pt-3.5 text-[11px] text-ink-faint">
            <div className="flex min-w-0 items-center gap-2 truncate">
              {post.author && (
                <Link
                  href={`/author/${post.author.slug}`}
                  className="truncate font-medium text-ink-muted hover:text-accent"
                >
                  {post.author.displayName}
                </Link>
              )}
              <span>·</span>
              <time
                dateTime={post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined}
                className="font-mono text-[10.5px]"
              >
                {formatDate(post.publishedAt)}
              </time>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10.5px] tabular-nums">
              <Clock className="h-3 w-3 text-signal" aria-hidden="true" />
              {post.readingTimeMinutes || 1} min
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        'editorial-card-hover group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface',
        className
      )}
    >
      <div>
        <Link
          href={`/blog/${post.slug}`}
          className="relative block aspect-[16/10] w-full overflow-hidden border-b border-border bg-slate-900"
        >
          <Image
            src={imageUrl}
            alt={post.featuredImage?.altText || post.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#070b14]/35 via-transparent to-transparent"
          />
          <span
            aria-hidden="true"
            className="absolute right-2.5 top-2.5 inline-flex h-7 w-7 translate-y-1 items-center justify-center rounded-md border border-white/20 bg-[#09101f]/75 text-white opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <div className="p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {post.category && (
                <Link href={`/category/${post.category.slug}`}>
                  <Badge variant="accent">{post.category.name}</Badge>
                </Link>
              )}
              <Badge variant={diff.variant}>{diff.label}</Badge>
            </div>
          </div>

          <h3 className="font-display text-[17.5px] font-bold leading-snug tracking-[-0.015em] text-ink transition-colors group-hover:text-accent">
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h3>

          {post.excerpt && (
            <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-ink-muted">
              {post.excerpt}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border px-5 py-3 text-[11px] text-ink-faint">
        <div className="flex min-w-0 items-center gap-2 truncate">
          {post.author && (
            <Link
              href={`/author/${post.author.slug}`}
              className="truncate font-medium text-ink-muted hover:text-accent"
            >
              {post.author.displayName}
            </Link>
          )}
          <span>·</span>
          <time
            dateTime={post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined}
            className="font-mono text-[10.5px]"
          >
            {formatDate(post.publishedAt)}
          </time>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10.5px] tabular-nums">
          <Clock className="h-3 w-3 text-signal" aria-hidden="true" />
          {post.readingTimeMinutes || 1}m
        </span>
      </div>
    </article>
  );
}
