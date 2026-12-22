import Link from 'next/link';
import Image from 'next/image';
import { Clock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn, formatDate } from '@/lib/utils';

const DIFFICULTY_LABELS = {
  BEGINNER: { label: 'Foundations', variant: 'success' },
  INTERMEDIATE: { label: 'Intermediate', variant: 'neutral' },
  ADVANCED: { label: 'Advanced', variant: 'warning' },
  RESEARCH: { label: 'Research', variant: 'accent' },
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

  const diff = DIFFICULTY_LABELS[post.difficulty] || DIFFICULTY_LABELS.INTERMEDIATE;
  const imageUrl = resolveArticleImage(post, fallbackIndex);

  if (variant === 'horizontal') {
    return (
      <article
        className={cn(
          'glass-panel group grid overflow-hidden rounded-xl transition-colors hover:border-border-strong sm:grid-cols-12',
          className
        )}
      >
        <Link
          href={`/blog/${post.slug}`}
          className="relative block aspect-[16/10] overflow-hidden bg-subtle sm:col-span-5 sm:aspect-auto sm:min-h-[185px]"
        >
          <Image
            src={imageUrl}
            alt={post.featuredImage?.altText || post.title}
            fill
            sizes="(max-width: 640px) 100vw, 280px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="flex flex-col justify-between p-5 sm:col-span-7">
          <div>
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              {post.category && (
                <Link href={`/category/${post.category.slug}`}>
                  <Badge variant="accent">{post.category.name}</Badge>
                </Link>
              )}
              <Badge variant={diff.variant}>{diff.label}</Badge>
            </div>

            <h3 className="text-lg font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-accent">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h3>

            {post.excerpt && (
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">{post.excerpt}</p>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-ink-faint">
            <div className="flex items-center gap-2 truncate">
              {post.author && (
                <Link href={`/author/${post.author.slug}`} className="truncate font-medium text-ink-muted hover:text-ink">
                  By {post.author.displayName}
                </Link>
              )}
              <span>·</span>
              <time dateTime={post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined}>
                {formatDate(post.publishedAt)}
              </time>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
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
        'glass-panel group flex h-full flex-col justify-between overflow-hidden rounded-xl transition-colors hover:border-border-strong',
        className
      )}
    >
      <div>
        <Link
          href={`/blog/${post.slug}`}
          className="relative block aspect-[16/10] w-full overflow-hidden border-b border-border bg-subtle"
        >
          <Image
            src={imageUrl}
            alt={post.featuredImage?.altText || post.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            {post.category && (
              <Link href={`/category/${post.category.slug}`}>
                <Badge variant="accent">{post.category.name}</Badge>
              </Link>
            )}
            <span className="inline-flex items-center gap-1 text-[11px] text-ink-faint">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {post.readingTimeMinutes || 1} min
            </span>
          </div>

          <h3 className="text-lg font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-accent">
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h3>

          {post.excerpt && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">{post.excerpt}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border px-5 py-3 text-[11px] text-ink-faint">
        {post.author && (
          <Link href={`/author/${post.author.slug}`} className="truncate font-medium text-ink-muted hover:text-ink">
            By {post.author.displayName}
          </Link>
        )}
        <time dateTime={post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined}>
          {formatDate(post.publishedAt)}
        </time>
      </div>
    </article>
  );
}
