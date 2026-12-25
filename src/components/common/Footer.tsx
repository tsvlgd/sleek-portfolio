'use client';

import { footerConfig } from '@/config/Footer';
import { socialLinks } from '@/config/Hero';
import { useResumeHost } from '@/lib/useResumeHost';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { HostLink } from './HostLink';
import { LinkArrow } from './LinkArrow';
import { YearLeft } from './YearLeft';

const external = socialLinks.filter((link) => link.href.startsWith('http'));

const linkStyle =
  'type-ui text-foreground/80 hover:text-foreground flex min-h-11 min-w-11 items-center justify-center gap-1 transition-colors';

/**
 * A sign off. The name closes the page in the hero's own bold. Under it, only
 * links that lead somewhere else: whoever gets here has just passed every
 * section.
 */
export default function Footer() {
  const pathname = usePathname();
  // The page is built ahead of time, so the current year is read after it loads:
  // read while rendering, it would differ from the built page every January.
  const [year, setYear] = useState(2026);
  useEffect(() => setYear(new Date().getFullYear()), []);
  const onResumeHost = useResumeHost();
  // The resume never links to itself: there, the way on is the portfolio.
  const onResume = onResumeHost || pathname === '/resume';

  return (
    <footer
      // Room below the last line, so the fixed dock on phones and the back to
      // top button never cover it.
      className="mx-auto w-full max-w-3xl px-4 pb-28 sm:pb-10"
    >
      <div className="@container">
        <p aria-hidden="true" className="footer-name">
          {footerConfig.developer}
        </p>
      </div>

      <YearLeft />

      <div className="pt-1.5">
        <nav
          aria-label="Footer"
          className="flex justify-center gap-x-3 sm:gap-x-4"
        >
          <HostLink href={onResume ? '/' : '/resume'} className={linkStyle}>
            {onResume ? 'Portfolio' : 'Resume'}
          </HostLink>
          {external.map((link) => (
            <a
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              // X is far narrower than its target: pull the spare width in.
              className={cn(linkStyle, 'last:-mx-2')}
            >
              {link.name === 'Twitter' ? 'X' : link.name}
              <LinkArrow />
            </a>
          ))}
        </nav>
        <p className="type-note text-muted-foreground -mt-1 flex justify-center gap-x-4">
          <span>
            © {year} {footerConfig.developer}
          </span>
        </p>
      </div>
    </footer>
  );
}
