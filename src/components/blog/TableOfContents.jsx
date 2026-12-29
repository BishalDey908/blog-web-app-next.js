'use client';

import { useEffect, useState } from 'react';
import { List } from 'lucide-react';
import { cn } from '@/lib/utils';

export function TableOfContents({ items = [] }) {
  const [activeId, setActiveId] = useState(items[0]?.id || '');

  useEffect(() => {
    if (!items.length) return;
    const elements = items.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-90px 0px -60% 0px', threshold: [0, 0.25, 0.75] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  if (!items.length) return null;

  return (
    <nav aria-label="Table of contents" className="rounded-xl border border-border bg-surface p-5">
      <div className="mb-3 flex items-center gap-2 font-sans text-[10.5px] font-semibold uppercase tracking-[0.06em] text-ink">
        <List className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
        On This Page
      </div>
      <ul className="max-h-[55vh] space-y-1 overflow-y-auto pr-1 text-[12.5px]">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li
              key={item.id}
              className={cn(item.level === 3 && 'pl-3', item.level === 4 && 'pl-5')}
            >
              <a
                href={`#${item.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'block border-l-2 py-1 pl-3 leading-snug transition-colors',
                  isActive
                    ? 'border-accent font-semibold text-accent'
                    : 'border-border text-ink-muted hover:border-border-strong hover:text-ink'
                )}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
