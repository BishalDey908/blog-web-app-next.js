import { sanitizeArticleHtml } from '@/lib/security';
import { cn } from '@/lib/utils';

/**
 * CLS-safe advertisement container. Renders only when the placement is active
 * in PostgreSQL AND has real AdSense IDs or a sanitized custom snippet.
 * Returns null cleanly when unconfigured so public readers never see admin notices.
 */
export function AdSlotRenderer({ placement, className }) {
  if (!placement || !placement.isActive) return null;

  const hasAdsense =
    placement.adProvider === 'ADSENSE' &&
    Boolean(placement.adClientId) &&
    Boolean(placement.adSlotId);
  const safeSnippet = placement.customSnippet ? sanitizeArticleHtml(placement.customSnippet) : '';

  if (!hasAdsense && !safeSnippet) return null;

  const minHeight = placement.minHeightPx || 90;

  return (
    <aside
      aria-label={`Advertisement: ${placement.name}`}
      style={{ minHeight: `${minHeight}px` }}
      className={cn(
        'flex w-full flex-col items-center justify-center rounded-lg border border-border bg-surface px-4 py-3 text-center',
        className
      )}
    >
      <span className="mb-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-faint">
        Sponsored
      </span>

      {hasAdsense ? (
        <ins
          className="adsbygoogle block w-full"
          style={{ display: 'block', minHeight: `${Math.max(50, minHeight - 28)}px` }}
          data-ad-client={placement.adClientId}
          data-ad-slot={placement.adSlotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div
          className="w-full overflow-hidden text-xs text-ink-muted"
          dangerouslySetInnerHTML={{ __html: safeSnippet }}
        />
      )}
    </aside>
  );
}
