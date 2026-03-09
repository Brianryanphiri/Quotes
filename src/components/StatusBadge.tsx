// components/StatusBadge.tsx
import { Document } from '@/types/document';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusStyles: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground',
  sent: 'bg-primary/10 text-primary',
  accepted: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400',
  paid: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400',
  overdue: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400',
};

export function StatusBadge({ status }: { status: Document['status'] }) {
  return (
    <Badge 
      className={cn(
        statusStyles[status], 
        "border-0 capitalize font-medium px-2 py-0.5 text-xs sm:text-sm whitespace-nowrap"
      )}
    >
      {status}
    </Badge>
  );
}