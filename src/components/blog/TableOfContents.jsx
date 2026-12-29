'use client';

import { useEffect, useState } from 'react';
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
    <nav aria-label="Table of contents" className="border-t-2 border-ink pt-3.5">
      <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-ink">
        On This Page
      </div>
      <ul className="max-h-[55vh] space-y-1.5 overflow-y-auto pr-1 text-[13px]">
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
                  'block border-l-2 py-0.5 pl-3 leading-snug transition-colors',
                  isActive
                    ? 'border-accent font-semibold text-accent'
                    : 'border-border text-ink-muted hover:border-ink hover:text-ink'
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
