import { cn } from '@/lib/utils';

const BADGE_VARIANTS = {
  neutral: 'bg-subtle text-ink-muted border-transparent',
  accent: 'bg-transparent text-accent-ink border-transparent px-0 font-bold uppercase tracking-[0.06em] text-[10.5px]',
  cyan: 'bg-subtle text-ink border-border',
  dark: 'bg-transparent text-[#ff8c75] border-transparent px-0 font-bold uppercase tracking-[0.08em] text-[11px]',
  success: 'bg-emerald-700/10 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300 border-transparent',
  warning: 'bg-amber-700/10 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300 border-transparent',
  danger: 'bg-red-700/10 text-red-700 dark:bg-red-400/15 dark:text-red-300 border-transparent',
};

export function Badge({ className, variant = 'neutral', children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[11px] font-semibold tracking-tight',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
