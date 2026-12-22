'use client';

import { useMemo } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';
import { analyzePostSeo } from '@/lib/seo';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

function StatusIcon({ status }) {
  if (status === 'pass') return <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-success" />;
  if (status === 'fail') return <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-danger" />;
  return <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-warning" />;
}

export function SeoInspector({
  title,
  slug,
  excerpt,
  contentHtml,
  seoTitle,
  metaDescription,
  focusKeyword,
  featuredImage,
}) {
  const analysis = useMemo(
    () =>
      analyzePostSeo({
        title,
        slug,
        excerpt,
        contentHtml,
        featuredImage,
        seo: {
          seoTitle,
          metaDescription,
          focusKeyword,
        },
      }),
    [title, slug, excerpt, contentHtml, seoTitle, metaDescription, focusKeyword, featuredImage]
  );

  const previewTitle = (seoTitle || title || 'Untitled Security Article').slice(0, 62);
  const previewDesc = (metaDescription || excerpt || 'Add a meta description to control your search snippet.').slice(
    0,
    160
  );

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-ink">Live SEO Audit &amp; SERP Preview</h2>
          <p className="text-[11px] text-ink-faint">
            Separates technical validation checks from editorial recommendations.
          </p>
        </div>
        <Badge
          variant={analysis.score >= 80 ? 'success' : analysis.score >= 55 ? 'warning' : 'danger'}
        >
          Score: {analysis.score}/100
        </Badge>
      </CardHeader>

      <CardContent className="space-y-5 p-5">
        {/* Google SERP Preview */}
        <div className="rounded-md border border-border bg-canvas p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">SERP Preview</p>
          <p className="mt-1 truncate text-xs text-emerald-700 dark:text-emerald-400">
            https://publication.domain/blog/{slug || 'article-slug'}
          </p>
          <p className="mt-0.5 text-base font-medium text-sky-700 dark:text-sky-400">{previewTitle}</p>
          <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{previewDesc}</p>
        </div>

        {/* Technical Validation Checklist */}
        <div className="space-y-2">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
            Technical Validations
          </p>
          <ul className="space-y-1.5 text-xs text-ink-muted">
            {analysis.validations.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <StatusIcon status={item.status} />
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Editorial Recommendations */}
        <div className="space-y-2 border-t border-border pt-4">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
            <Info className="h-3.5 w-3.5 text-accent" />
            Recommendations (Advisory)
          </p>
          <ul className="space-y-1.5 text-xs text-ink-muted">
            {analysis.recommendations.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <StatusIcon status={item.status} />
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
