import { cn } from '@/lib/utils';

const BADGE_VARIANTS = {
  neutral: 'bg-subtle text-ink-muted border-border',
  accent: 'bg-accent-soft text-accent-ink border-accent/20',
  cyan: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/25',
  dark: 'bg-white/10 text-cyan-200 border-white/15',
  success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  warning: 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25',
  danger: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/25',
};

export function Badge({ className, variant = 'neutral', children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em]',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
