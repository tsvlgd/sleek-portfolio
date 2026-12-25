import { cn } from '@/lib/utils';
import { ArrowUpRight } from 'lucide-react';
import { ReactNode } from 'react';

/**
 * The mark of a link that leaves the site. Pointed at, focused or pressed, the
 * glyph slides out to the upper right and its twin slides in from the lower
 * left. A profile icon can take the arrow's place and leave the same way.
 *
 * The link itself is untouched: it opens at once, and every kind of click works.
 * It is an icon and not the ↗ character, which phones draw as an emoji.
 */
export function LinkArrow({
  className,
  children = <ArrowUpRight className="size-full" />,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span aria-hidden="true" className={cn('link-arrow size-3.5', className)}>
      <span>{children}</span>
      <span>{children}</span>
    </span>
  );
}
