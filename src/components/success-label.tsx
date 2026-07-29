import { LucideCheck } from 'lucide-react';

type SuccessLabelProps = {
  label?: string;
};

/**
 * Plain success text (not a button) — shown in place of an action button
 * right after it succeeds. Matches the default Button's box model (h-8,
 * gap-1.5, px-2.5) so swapping between them doesn't resize the container.
 */
export function SuccessLabel({ label = 'Added!' }: SuccessLabelProps) {
  return (
    <span className="inline-flex h-8 items-center justify-center gap-1.5 px-2.5 text-sm font-medium text-green-600 dark:text-green-500">
      <LucideCheck className="size-4" /> {label}
    </span>
  );
}
