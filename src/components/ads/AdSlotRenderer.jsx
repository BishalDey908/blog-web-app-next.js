import { sanitizeArticleHtml } from '@/lib/security';
import { cn } from '@/lib/utils';

/**
 * CLS-safe advertisement container. Renders only when the placement is active
 * in PostgreSQL, reserving minHeightPx to protect Core Web Vitals.
 */
export function AdSlotRenderer({ placement, className }) {
  if (!placement || !placement.isActive) return null;

  const minHeight = placement.minHeightPx || 90;
  const safeSnippet = placement.customSnippet ? sanitizeArticleHtml(placement.customSnippet) : '';

  return (
    <aside
      aria-label={`Advertisement: ${placement.name}`}
      style={{ minHeight: `${minHeight}px` }}
      className={cn(
        'flex w-full flex-col items-center justify-center rounded-lg border border-border bg-subtle/40 px-4 py-3 text-center',
        className
      )}
    >
      <span className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-faint">
        Sponsored
      </span>

      {placement.adProvider === 'ADSENSE' && placement.adClientId && placement.adSlotId ? (
        <ins
          className="adsbygoogle block w-full"
          style={{ display: 'block', minHeight: `${minHeight}px` }}
          data-ad-client={placement.adClientId}
          data-ad-slot={placement.adSlotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : safeSnippet ? (
        <div
          className="w-full overflow-hidden text-xs text-ink-muted"
          dangerouslySetInnerHTML={{ __html: safeSnippet }}
        />
      ) : (
        <p className="text-xs text-ink-faint">Ad placement active — configure slot credentials in Admin.</p>
      )}
    </aside>
  );
}
