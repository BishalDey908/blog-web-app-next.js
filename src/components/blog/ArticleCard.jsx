import Link from 'next/link';
import Image from 'next/image';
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
  '/images/editorial/network-parallax.webp',
  '/images/editorial/hardware-parallax.webp',
  '/images/editorial/topic-linux.webp',
  '/images/editorial/global-network.webp',
];

export function resolveArticleImage(post, fallbackIndex = 0) {
  return (
    post?.featuredImage?.secureUrl ||
    post?.featuredImage?.url ||
    FALLBACK_IMAGES[fallbackIndex % FALLBACK_IMAGES.length]
  );
}

/**
 * Frameless editorial story unit — sharp photography, vermilion topic label,
 * strong Sora headline, and clean metadata with zero SaaS card-box clutter.
 */
export function ArticleCard({ post, variant = 'grid', fallbackIndex = 0, className }) {
  if (!post) return null;

  const imageUrl = resolveArticleImage(post, fallbackIndex);

  if (variant === 'compact') {
    return (
      <article className={cn('group flex items-start gap-4 py-4 first:pt-0 last:pb-0', className)}>
        <Link
          href={`/blog/${post.slug}`}
          className="relative h-16 w-24 shrink-0 overflow-hidden bg-subtle"
        >
          <Image
            src={imageUrl}
            alt={post.featuredImage?.altText || post.title}
            fill
            sizes="96px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="min-w-0 flex-1">
          {post.category && (
            <Link
              href={`/category/${post.category.slug}`}
              className="mb-1 block text-[10px] font-bold uppercase tracking-[0.09em] text-accent-ink hover:underline"
            >
              {post.category.name}
            </Link>
          )}
          <h4 className="font-display line-clamp-2 text-[14px] font-bold leading-snug tracking-[-0.015em] text-ink transition-colors group-hover:text-accent">
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h4>
          <p className="mt-1 text-[11px] text-ink-faint">
            {formatDate(post.publishedAt)} · {post.readingTimeMinutes || 1} min
          </p>
        </div>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article
        className={cn(
          'group grid gap-5 border-b border-border pb-8 sm:grid-cols-12 sm:items-start',
          className
        )}
      >
        <Link
          href={`/blog/${post.slug}`}
          className="relative block aspect-[16/10] overflow-hidden bg-subtle sm:col-span-5"
        >
          <Image
            src={imageUrl}
            alt={post.featuredImage?.altText || post.title}
            fill
            sizes="(max-width: 640px) 100vw, 340px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="flex flex-col justify-between sm:col-span-7">
          {post.category && (
            <Link
              href={`/category/${post.category.slug}`}
              className="mb-2 inline-block text-[11px] font-bold uppercase tracking-[0.09em] text-accent-ink hover:underline"
            >
              {post.category.name}
            </Link>
          )}

          <h3 className="font-display text-2xl font-bold leading-[1.16] tracking-[-0.025em] text-ink transition-colors group-hover:text-accent">
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h3>

          {post.excerpt && (
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">
              {post.excerpt}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-ink-faint">
            {post.author && (
              <Link
                href={`/author/${post.author.slug}`}
                className="font-semibold text-ink hover:text-accent"
              >
                {post.author.displayName}
              </Link>
            )}
            <span>·</span>
            <time dateTime={post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined}>
              {formatDate(post.publishedAt)}
            </time>
            <span>·</span>
            <span>{post.readingTimeMinutes || 1} min read</span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={cn('group flex h-full flex-col', className)}>
      <Link
        href={`/blog/${post.slug}`}
        className="relative mb-3.5 block aspect-[16/10] w-full overflow-hidden bg-subtle"
      >
        <Image
          src={imageUrl}
          alt={post.featuredImage?.altText || post.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col">
        {post.category && (
          <Link
            href={`/category/${post.category.slug}`}
            className="mb-1.5 inline-block text-[10.5px] font-bold uppercase tracking-[0.09em] text-accent-ink hover:underline"
          >
            {post.category.name}
          </Link>
        )}

        <h3 className="font-display text-[19px] font-bold leading-[1.22] tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>

        {post.excerpt && (
          <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-ink-muted">
            {post.excerpt}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3.5 text-[11.5px] text-ink-faint">
          {post.author && (
            <Link
              href={`/author/${post.author.slug}`}
              className="font-semibold text-ink-muted hover:text-ink"
            >
              {post.author.displayName}
            </Link>
          )}
          <span>·</span>
          <time dateTime={post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined}>
            {formatDate(post.publishedAt)}
          </time>
        </div>
      </div>
    </article>
  );
}
