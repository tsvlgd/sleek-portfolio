import { cn } from '@/lib/utils';

/**
 * Dashed divider band between sections, borrowed from the reference layout.
 *
 * A thin full-width band with a 45 degree repeating gradient of the border
 * colour and four corner squares. Replaces heavy section spacing with a single
 * hairline rhythm.
 */
export function Divider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'border-border relative h-4 w-full overflow-hidden border-y border-dashed',
        className,
      )}
    >
      <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,hsl(var(--border))_4px,hsl(var(--border))_8px)] opacity-40" />
      <span className="border-border bg-background absolute -top-[3px] -left-[3px] size-1.5 border" />
      <span className="border-border bg-background absolute -top-[3px] -right-[3px] size-1.5 border" />
      <span className="border-border bg-background absolute -bottom-[3px] -left-[3px] size-1.5 border" />
      <span className="border-border bg-background absolute -right-[3px] -bottom-[3px] size-1.5 border" />
    </div>
  );
}
