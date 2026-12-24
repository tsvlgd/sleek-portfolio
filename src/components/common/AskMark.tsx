import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

/**
 * The mark on every button that opens the command bar: an outlined sparkle in
 * the text's own colour, like the icons beside it. No brand mark and no accent
 * colour (owner). One quiet ring leaves it every few seconds until the visitor
 * has opened the bar once (`data-asked`, set by the header).
 */
export function AskMark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn('relative block', className)}>
      <span className="ask-pulse absolute -inset-1 rounded-full border border-current opacity-0" />
      <Sparkles className="ask-twinkle size-full" strokeWidth={1.75} />
    </span>
  );
}
