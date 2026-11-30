'use client';

import { footerConfig } from '@/config/Footer';
import { socialLinks } from '@/config/Hero';
import { navItemsForHost } from '@/config/Navbar';
import { useResumeHost } from '@/lib/useResumeHost';

import { HostLink } from './HostLink';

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
      className="relative mx-auto w-full max-w-3xl px-4 pt-4 pb-14"
    >
      {/*
        A document footer, not a floating card. The card was the only rounded
        panel on the site and it fought every hairline separated section above
        it. Two rules do the framing: one opens the footer, one closes the
        colophon.
      */}
      <div className="border-border border-t pt-8">
        <div className="flex flex-col gap-7 sm:flex-row sm:justify-between">
          <div>
            <p className="micro-label">Navigate</p>
            <nav className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {navItemsForHost(onResumeHost).map((item) => (
                <HostLink
                  key={item.href}
                  href={item.href}
                  className="text-muted-foreground hover:text-brand text-sm transition-colors"
                >
                  {item.label}
                </HostLink>
              ))}
            </nav>
          </div>

          <div>
            <p className="micro-label">Connect</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  target={link.href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  aria-label={link.name}
                  className="border-border text-muted-foreground hover:border-brand/40 hover:text-brand flex size-11 items-center justify-center rounded-full border transition-colors sm:size-10 [&>svg]:size-4 sm:[&>svg]:size-3.5"
                >
                  {link.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-border mt-8 flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
              {footerConfig.text} {footerConfig.developer}
            </p>
            <p className="text-muted-foreground/70 mt-1.5 font-mono text-xs">
              {footerConfig.copyright}
            </p>
          </div>
          {footerConfig.stack ? (
            <p className="text-muted-foreground/60 font-mono text-xs">
              {footerConfig.stack}
            </p>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
