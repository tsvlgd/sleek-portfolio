'use client';

import { Menu, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { CommandPalette } from './CommandPalette';
import { HostLink } from './HostLink';
import { ThemeToggleButton } from './ThemeSwitch';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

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
        className="glass sticky top-0 z-50 w-full rounded-none border-x-0 border-t-0"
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
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="text-muted-foreground hover:text-foreground hover:bg-muted inline-flex size-11 items-center justify-center rounded-full transition-colors sm:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="size-4" />
              ) : (
                <Menu className="size-4" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div className="border-border mx-auto max-w-3xl border-t px-4 pb-3 sm:hidden">
            <button
              onClick={() => {
                setMobileOpen(false);
                setPaletteOpen(true);
              }}
              className="text-muted-foreground hover:bg-muted mt-3 flex min-h-11 w-full items-center gap-2 rounded-full px-4 py-2.5 text-left text-sm transition-colors"
            >
              <Search className="size-3.5" />
              Search
            </button>
          </div>
        ) : null}
      </header>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </>
  );
}
