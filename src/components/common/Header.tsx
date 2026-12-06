'use client';

import { navItemsForHost } from '@/config/Navbar';
import { useResumeHost } from '@/lib/useResumeHost';
import { ArrowUpRight, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

import { CommandPalette } from './CommandPalette';
import { HostLink } from './HostLink';
import { DesktopDock, PhoneDock } from './NavDock';
import { ThemeToggleButton } from './ThemeSwitch';

export default function Header() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const onResumeHost = useResumeHost();
  const links = navItemsForHost(onResumeHost).filter(
    (item) => item.href !== '/resume',
  );
  const showResume = !onResumeHost;

  // Navigation B: past the top of the page the desktop bar folds away and the
  // floating dock takes over (NavDock).
  const [docked, setDocked] = useState(false);
  useEffect(() => {
    const read = () => setDocked(window.scrollY > 160);
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <>
      <header
        data-site-chrome=""
        data-docked={docked ? 'true' : undefined}
        className="glass sticky top-0 z-50 w-full rounded-none border-x-0 border-t-0 transition-[opacity,transform] duration-300 sm:data-[docked=true]:pointer-events-none sm:data-[docked=true]:-translate-y-full sm:data-[docked=true]:opacity-0"
      >
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-4 px-4">
          <div className="flex min-w-0 items-center gap-5">
            {/*
              Visible at every width, including mobile. It was hidden below sm
              on the assumption that the hamburger covered it, but the hamburger
              only appears once opened, so on a phone there was no way back to
              the home page from any other route without opening a menu first.
              At 390px this still fits beside the theme toggle and hamburger.

              On the resume host the root is not home, it is the resume already
              on screen, so `HostLink` sends this mark to the site instead.
            */}
            <HostLink
              href="/"
              className="text-muted-foreground hover:text-foreground flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold tracking-tight transition-colors"
              aria-label="Mehfooj Alam, home"
            >
              <span aria-hidden="true" className="font-normal opacity-60">
                ~/
              </span>
              mehfooj
            </HostLink>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <nav aria-label="Main" className="hidden items-center md:flex">
              {links.map((item) => (
                <HostLink
                  key={item.href}
                  href={item.href}
                  className="text-muted-foreground hover:text-foreground rounded-md px-2.5 py-1.5 text-[13px] whitespace-nowrap transition-colors"
                >
                  {item.label}
                </HostLink>
              ))}
              {showResume ? (
                <>
                  <span
                    aria-hidden="true"
                    className="bg-border mx-2 h-4 w-px"
                  />
                  <HostLink
                    href="/resume"
                    className="text-foreground inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[13px] whitespace-nowrap"
                  >
                    Resume
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </HostLink>
                </>
              ) : null}
            </nav>
            {/*
              The shortcut lives in the trigger rather than in a tooltip. It is
              the only affordance telling a keyboard user the palette exists,
              and it doubles as the button's hit area.
            */}
            <button
              onClick={() => setPaletteOpen(true)}
              className="border-border text-muted-foreground hover:text-foreground hover:border-brand/40 hover:text-brand hidden h-9 items-center gap-2 rounded-full border pr-2 pl-3 transition-colors sm:inline-flex"
              aria-label="Open command palette"
            >
              <Search className="size-3.5" />
              <kbd className="font-sans text-[10px] leading-none">Ctrl</kbd>
              <kbd className="bg-muted text-muted-foreground border-border/70 rounded border px-1 font-sans text-[10px] leading-[18px]">
                K
              </kbd>
            </button>
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <DesktopDock shown={docked} />
      <PhoneDock />

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </>
  );
}
