import { cn } from '@/lib/utils';

/**
 * A company logo as a quiet monochrome mark.
 *
 * The source is a transparent alpha mask, painted with `currentColor` through
 * `mask`. The original logos mixed dark squares and transparent marks in brand
 * colours; as masks they become one set at one size and one weight, and they
 * follow the theme without a file per theme.
 */
export function CompanyMark({
  src,
  className,
}: {
  src: string;
  className?: string;
}) {
  const mask = `url(${src}) center / contain no-repeat`;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'text-foreground/65 inline-block size-4 shrink-0 bg-current',
        className,
      )}
      style={{ mask, WebkitMask: mask }}
    />
  );
}
