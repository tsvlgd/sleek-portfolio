import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';
import { ReactNode } from 'react';

/** The plus that turns into a cross. One size and one slot for every list. */
export function RowToggleIcon({
  open,
  className,
}: {
  open: boolean;
  className?: string;
}) {
  return (
    <Plus
      aria-hidden="true"
      strokeWidth={1.75}
      className={cn(
        'text-muted-foreground group-hover:text-foreground size-[18px] shrink-0 transition-[rotate,color] duration-300 ease-out',
        open && 'text-foreground rotate-45',
        className,
      )}
    />
  );
}

/**
 * What a row opens. It stays in the document while closed, so search engines
 * read it, and `inert` keeps the keyboard out.
 */
export function RowPanel({
  id,
  open,
  children,
}: {
  id: string;
  open: boolean;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      inert={!open}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-300',
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
      )}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}
