import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

/**
 * The signature element of the design system: a mono micro-label carrying a
 * section numeral, a hairline, and an optional Japanese word.
 *
 * This is the ONE place the design introduces a new typographic register, which
 * is exactly why it lands — everywhere else stays in the reading voice.
 *
 * Japanese glyphs use the system stack, so no webfont is downloaded to render
 * two characters.
 */
export function SectionLabel({
  index,
  label,
  jp,
  className,
}: {
  index?: string;
  label: string;
  jp?: string;
  className?: string;
}) {
  return (
    <p className={cn('micro-label flex items-center gap-2', className)}>
      {index ? (
        <>
          <span className="text-brand">{index}</span>
          <span aria-hidden="true" className="bg-border h-px w-4" />
        </>
      ) : null}
      {/* The section's name in the hero's accent italic, same grey as the rest
          of the label (owner). Normal case at 15px: a thin italic does not
          read at the mono's 11px in capitals. */}
      <span className="font-accent text-[15px] leading-none tracking-normal normal-case">
        {label}
      </span>
      {jp ? (
        <span className="micro-label-jp text-muted-foreground/60">{jp}</span>
      ) : null}
    </p>
  );
}

/**
 * The index gutter. The hero portrait, the About quote's hanging indent and
 * every Experience date sit in this left column, so the name, the quote and the
 * company names share one second edge. One definition, so the column never
 * drifts between sections or pages.
 */
export const gutterGrid =
  'grid grid-cols-[5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-8';

/**
 * Section wrapper: owns the vertical rhythm (generous 間) so no individual
 * section has to remember it.
 *
 * Every section shares ONE content axis. An earlier version let some sections
 * break out to a wider container; the result was two left edges on the page
 * and labels that no longer lined up with each other. One axis reads as
 * deliberate, and 56rem also fits the GitHub grid without a scrollbar.
 */
export function Section({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        'mx-auto w-full max-w-3xl scroll-mt-20 px-4 py-10 sm:py-12',
        className,
      )}
    >
      {children}
    </section>
  );
}
