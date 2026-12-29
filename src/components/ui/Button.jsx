import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

const VARIANT_CLASSES = {
  primary: 'bg-accent text-white hover:bg-accent-hover border border-transparent',
  secondary: 'bg-subtle text-ink hover:bg-border border border-border',
  outline: 'bg-transparent text-ink border border-ink hover:bg-ink hover:text-canvas',
  ghost: 'bg-transparent text-ink-muted hover:text-ink hover:bg-subtle/80 border border-transparent',
  danger: 'bg-status-danger text-white hover:opacity-90 border border-transparent',
  dark: 'bg-white text-[#0E0E10] hover:bg-stone-200 border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-4 text-sm gap-2',
  lg: 'h-11 px-6 text-sm gap-2',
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
        'inline-flex items-center justify-center rounded-[3px] font-semibold transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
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
