'use client';

import { footerConfig } from '@/config/Footer';
import { socialLinks } from '@/config/Hero';
import { navItemsForHost } from '@/config/Navbar';
import { useResumeHost } from '@/lib/useResumeHost';
import { ArrowUpRight } from 'lucide-react';

import { DelhiClock } from './DelhiClock';
import { HostLink } from './HostLink';

const year = new Date().getFullYear();
const external = socialLinks.filter((link) => link.href.startsWith('http'));

/**
 * A sign off: one row of links, then the name set large and faint as the last
 * thing on the page, with the year and local time under it.
 *
 * Social links are text, not round icon buttons, so the footer reads as one
 * line of type. The email lives in Contact directly above.
 */
export default function Footer() {
  /**
   * The same rule as the header: on the resume host every site path is rewritten
   * back to the resume, so the footer has to point at the site instead of at
   * routes that no longer exist there.
   */
  const onResumeHost = useResumeHost();

  return (
    <footer
      data-site-chrome=""
      // Extra room below the colophon until the column clears the fixed
      // scroll to top button, which otherwise covers the local time.
      className="relative mx-auto w-full max-w-3xl px-4 pt-4 pb-24 lg:pb-10"
    >
      <div className="border-border border-t pt-8">
        <div className="grid gap-x-8 text-sm sm:flex sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-y-4">
          <nav
            aria-label="Footer"
            className="grid grid-cols-3 gap-x-5 sm:flex sm:flex-wrap sm:gap-y-2"
          >
            {navItemsForHost(onResumeHost).map((item) => (
              <HostLink
                key={item.href}
                href={item.href}
                className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center transition-colors sm:min-h-0"
              >
                {item.label}
              </HostLink>
            ))}
          </nav>
          <div className="grid grid-cols-3 gap-x-5 sm:flex sm:flex-wrap sm:gap-y-2">
            {external.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1 transition-colors sm:min-h-0"
              >
                {link.name === 'Twitter' ? 'X' : link.name}
                {/* An icon, not the ↗ character: iOS and many Android phones
                    draw that character as an emoji. */}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        {/* Sized to the column, so the name spans it edge to edge. */}
        <div className="@container mt-10">
          <p
            aria-hidden="true"
            className="text-foreground/[0.07] -ml-[0.05em] overflow-x-clip pb-[0.12em] text-[16cqw] leading-[0.85] font-bold tracking-[-0.04em] whitespace-nowrap select-none"
          >
            {footerConfig.developer}
          </p>
        </div>

        <div className="text-muted-foreground mt-2 flex flex-wrap justify-between gap-2 font-mono text-[13px]">
          <span>
            © {year} {footerConfig.developer}
          </span>
          <DelhiClock />
        </div>
      </div>
    </footer>
  );
}
