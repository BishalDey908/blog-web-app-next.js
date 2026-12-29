import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

const VARIANT_CLASSES = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:text-white dark:hover:bg-blue-400 border border-transparent shadow-sm',
  secondary: 'bg-subtle text-ink hover:bg-border border border-border',
  outline: 'bg-transparent text-ink border border-border-strong hover:border-accent hover:text-accent hover:bg-accent-soft/50',
  ghost: 'bg-transparent text-ink-muted hover:text-ink hover:bg-subtle/80 border border-transparent',
  danger: 'bg-status-danger text-white hover:opacity-90 border border-transparent',
  dark: 'bg-white text-slate-950 hover:bg-slate-100 border border-transparent shadow-sm',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-sm gap-2',
  icon: 'h-9 w-9 p-0',
};

export const Button = forwardRef(function Button(
  { className, variant = 'primary', size = 'md', type = 'button', disabled = false, children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});
