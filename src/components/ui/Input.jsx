import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

const BASE_FIELD_CLASS =
  'w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-50';

export const Input = forwardRef(function Input({ className, label, error, hint, id, ...props }, ref) {
  const fieldId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={fieldId} className="block text-xs font-medium text-ink">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={fieldId}
        aria-invalid={error ? 'true' : 'false'}
        className={cn(BASE_FIELD_CLASS, error && 'border-status-danger focus:border-status-danger', className)}
        {...props}
      />
      {hint && !error && <p className="text-xs text-ink-faint">{hint}</p>}
      {error && <p className="text-xs text-status-danger">{error}</p>}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea({ className, label, error, hint, id, rows = 4, ...props }, ref) {
  const fieldId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={fieldId} className="block text-xs font-medium text-ink">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        aria-invalid={error ? 'true' : 'false'}
        className={cn(BASE_FIELD_CLASS, error && 'border-status-danger focus:border-status-danger', className)}
        {...props}
      />
      {hint && !error && <p className="text-xs text-ink-faint">{hint}</p>}
      {error && <p className="text-xs text-status-danger">{error}</p>}
    </div>
  );
});

export const Select = forwardRef(function Select({ className, label, error, id, children, ...props }, ref) {
  const fieldId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={fieldId} className="block text-xs font-medium text-ink">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={fieldId}
        aria-invalid={error ? 'true' : 'false'}
        className={cn(BASE_FIELD_CLASS, error && 'border-status-danger focus:border-status-danger', className)}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-status-danger">{error}</p>}
    </div>
  );
});
