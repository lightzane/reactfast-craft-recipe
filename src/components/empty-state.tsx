import { Link } from 'react-router';

import { Button } from '@/components/ui/button';

type EmptyStateProps = {
  message: string;
  actionLabel: string;
  actionTo: string;
};

/** A dashed-border placeholder shown when a page has no data yet, with a CTA to go fix that. */
export function EmptyState({ message, actionLabel, actionTo }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center">
      <p className="text-muted-foreground text-sm">{message}</p>
      <Button asChild variant="outline">
        <Link to={actionTo}>{actionLabel}</Link>
      </Button>
    </div>
  );
}
