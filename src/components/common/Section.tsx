import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

/**
 * The line above every section heading: a numeral in the brand hue, a hairline,
 * the section's name in the thin italic and an optional Japanese word.
 *
 * Japanese glyphs use the system stack, so no webfont is downloaded to render
 * two characters.
 */
export function SectionLabel({
  index,
  label,
  jp,
}: {
  index: string;
  label: string;
  jp?: string;
}) {
  return (
    <p className="text-muted-foreground flex items-center gap-2.5">
      <span className="type-accent text-brand">{index}</span>
      <span aria-hidden="true" className="bg-foreground/20 h-px w-5" />
      <span className="type-accent">{label}</span>
      {jp ? (
        <span lang="ja" className="label-jp">
          {jp}
        </span>
      ) : null}
    </p>
  );
}

/** The one section heading. Every section on the page uses it. */
export function SectionHeading({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <h2 className={cn('type-heading mt-3', className)}>{children}</h2>;
}

/**
 * Section wrapper: owns the vertical rhythm, so no individual section has to
 * remember it.
 *
 * Every section shares ONE content axis. An earlier version let some sections
 * break out to a wider container; the result was two left edges on the page
 * and labels that no longer lined up with each other.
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
        'mx-auto w-full max-w-3xl scroll-mt-20 px-4 py-8 sm:py-10',
        className,
      )}
    >
      {children}
    </section>
  );
}
