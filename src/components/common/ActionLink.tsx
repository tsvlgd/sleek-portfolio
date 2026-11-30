import { cn } from '@/lib/utils';
import Link from 'next/link';
import { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'text';

/**
 * The three action styles on the site, in one place.
 *
 * Before this, every page invented its own: a filled pill in the hero, a glass
 * pill under the experience list, bare grey text on a project row, and a
 * bordered square on the contact page. Same job, four different controls.
 *
 * - primary: ink fill, paper text. One per view.
 * - secondary: hairline border, brand on hover.
 * - text: a quiet inline link with a real underline affordance.
 */
const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-primary text-primary-foreground inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-transform hover:-translate-y-0.5',
  secondary:
    'border-border text-foreground hover:border-brand/50 hover:text-brand inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors',
  text: 'text-muted-foreground hover:text-brand inline-flex items-center gap-1 text-sm underline-offset-4 transition-colors hover:underline',
};

export function ActionLink({
  href,
  children,
  variant = 'primary',
  className,
  icon,
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  icon?: ReactNode;
  external?: boolean;
}) {
  const classes = cn(VARIANTS[variant], className);

  if (external) {
    return (
      <a
        href={href}
        className={classes}
        target={href.startsWith('http') ? '_blank' : undefined}
        rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
      >
        {children}
        {icon}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
      {icon}
    </Link>
  );
}
