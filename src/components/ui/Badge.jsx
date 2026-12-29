import { cn } from '@/lib/utils';

const BADGE_VARIANTS = {
  neutral: 'bg-subtle text-ink-muted border-border',
  accent: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300 border-blue-200/80 dark:border-blue-400/20',
  cyan: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200 border-slate-200 dark:border-white/15',
  dark: 'bg-white/[0.08] text-slate-100 border-white/15',
  success: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-400/20',
  warning: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 border-amber-200/80 dark:border-amber-400/20',
  danger: 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300 border-red-200/80 dark:border-red-400/20',
};

export function Badge({ className, variant = 'neutral', children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-semibold tracking-tight',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
