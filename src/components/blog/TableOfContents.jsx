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
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  if (!items.length) return null;

  return (
    <nav aria-label="Table of contents" className="glass-panel rounded-xl p-5">
      <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
        <List className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        On This Page
      </div>
      <ul className="space-y-1.5 text-xs">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li
              key={item.id}
              className={cn(item.level === 3 && 'pl-3', item.level === 4 && 'pl-5')}
            >
              <a
                href={`#${item.id}`}
                className={cn(
                  'block border-l-2 py-0.5 pl-2.5 leading-snug transition-colors',
                  isActive
                    ? 'border-accent font-medium text-accent'
                    : 'border-transparent text-ink-muted hover:border-border-strong hover:text-ink'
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
