import { cn } from '../../lib/utils';

import type { ReactNode } from 'react';

interface FormFeedbackProps {
  error?: ReactNode;
  success?: ReactNode;
  className?: string;
}

export function FormFeedback({ error, success, className }: FormFeedbackProps) {
  if (!error && !success) return null;

  return (
    <p
      role={error ? 'alert' : 'status'}
      className={cn(
        'text-sm',
        error ? 'text-destructive' : 'text-emerald-700 dark:text-emerald-400',
        className,
      )}
    >
      {error ?? success}
    </p>
  );
}
