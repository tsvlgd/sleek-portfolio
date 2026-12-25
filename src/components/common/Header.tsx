'use client';

import { navItemsForHost } from '@/config/Navbar';
import { type CommandBarRequest, onCommandBar } from '@/lib/commandBar';
import { useResumeHost } from '@/lib/useResumeHost';
import { cn } from '@/lib/utils';
import { FileText, type LucideIcon, Mail } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';

import { AskMark } from './AskMark';
import { HeaderCaret, HeaderLight, LeavingLight } from './HeaderEffects';
import { HostLink } from './HostLink';
import { DesktopDock, PhoneDock } from './NavDock';
import { ThemeToggleButton } from './ThemeSwitch';

const loadCommandBar = () =>
  import('./CommandPalette').then((m) => m.CommandPalette);
const CommandPalette = dynamic(loadCommandBar, { ssr: false });

/** The header's own links, each with the icon the docks use for it. */
const ICONS: Record<string, LucideIcon> = {
  '/#contact': Mail,
  '/resume': FileText,
};

export default function Header() {
  const [bar, setBar] = useState<CommandBarRequest | null>(null);
  const onResumeHost = useResumeHost();
  // Only what a visitor may want at once. The sections are in the dock and the
  // command bar, and repeating them here was noise (owner).
  const links = navItemsForHost(onResumeHost).filter(
    (item) => ICONS[item.href],
  );

  // Navigation B: past the top of the page the desktop bar folds away and the
  // floating dock takes over (NavDock).
  const [docked, setDocked] = useState(false);
  // Folded away it must also leave the tab order, or focus lands on links no
  // one can see. Phones keep the header on screen, so there it stays reachable.
  const [folded, setFolded] = useState(false);
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 40rem)');
    const read = () => {
      // On the home page the dock waits until About reaches the top, so it
      // never covers the hero (owner). Other pages have no hero to protect.
      const about = document.getElementById('about');
      const past = about
        ? about.getBoundingClientRect().top <= 72
        : window.scrollY > 160;
      setDocked(past);
      setFolded(past && wide.matches);
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    wide.addEventListener('change', read);
    return () => {
      window.removeEventListener('scroll', read);
      wide.removeEventListener('change', read);
    };
  }, []);

  // The keys that open the command bar: Ctrl or Cmd K, `/`, and Shift with `/`
  // for the agent list. The single keys stand back while someone is typing.
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault();
        setBar((open) => (open ? null : {}));
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key !== '/' && event.key !== '?') return;
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('input, textarea, select, [contenteditable]'))
        return;
      event.preventDefault();
      setBar((open) => open ?? { pickAgent: event.key === '?' });
    };
    window.addEventListener('keydown', handler);
    const stop = onCommandBar(setBar);
    // Fetched once the page has settled, so the first key press finds it ready.
    const preload = window.setTimeout(loadCommandBar, 1500);
    return () => {
      window.removeEventListener('keydown', handler);
      stop();
      clearTimeout(preload);
    };
  }, []);
  // The pulse on the AI mark has done its job once the bar has been opened.
  useEffect(() => {
    try {
      if (bar) localStorage.setItem('asked', '1');
      if (localStorage.getItem('asked'))
        document.documentElement.dataset.asked = '';
    } catch {
      // Storage can be blocked; the mark then simply keeps pulsing.
    }
  }, [bar]);

  const closeBar = useCallback(() => setBar(null), []);

  return (
    <>
      <header
        data-site-chrome=""
        data-docked={docked ? 'true' : undefined}
        inert={folded}
        className="sticky top-0 z-50 w-full transition-[opacity,transform] duration-300 sm:data-[docked=true]:pointer-events-none sm:data-[docked=true]:-translate-y-full sm:data-[docked=true]:opacity-0"
      >
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-4 px-4">
          {/* On the resume host the root is not home, it is the resume already
              on screen, so `HostLink` sends this mark to the site instead. */}
          <div className="relative flex items-center">
            <HostLink
              href="/"
              className="inline-flex min-h-11 min-w-11 items-center pb-0.5"
              aria-label="Mehfooj Alam, home"
            >
              <span className="type-mark">mehfooj</span>
            </HostLink>
            <HeaderCaret />
          </div>

          <div className="flex shrink-0 items-center sm:gap-1">
            <nav aria-label="Main" className="flex items-center sm:gap-1">
              {links.map((item) => {
                const Icon = ICONS[item.href];
                return (
                  <HostLink
                    key={item.href}
                    href={item.href}
                    data-path={item.href.replace('/#', '/')}
                    className={cn(
                      'type-ui text-foreground/75 hover:text-foreground focus-visible:text-foreground inline-flex min-h-11 items-center gap-2 px-[13px] whitespace-nowrap transition-colors sm:px-2.5',
                      // Phones reach Contact from the dock under the thumb.
                      item.href === '/#contact' && 'max-sm:hidden',
                    )}
                  >
                    <Icon
                      className="size-[18px]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    {item.label}
                  </HostLink>
                );
              })}
            </nav>
            {/* The shortcut lives in the trigger, so a visitor learns the key
                by looking at the button. Phones get the mark alone. */}
            <button
              onClick={() => setBar({})}
              data-path="/ask"
              className="type-ui sm:border-foreground/15 text-foreground/75 hover:text-foreground focus-visible:text-foreground sm:hover:border-foreground/35 inline-flex size-11 cursor-pointer items-center justify-center gap-2 rounded-full transition-colors sm:mx-1.5 sm:h-9 sm:w-auto sm:border sm:pr-2 sm:pl-3"
              aria-label="Open the command bar"
              aria-keyshortcuts="/ Control+K Meta+K"
              title="Go anywhere, ask anything"
            >
              <AskMark className="size-[18px]" />
              <span className="max-sm:hidden">Go or ask</span>
              <kbd className="bg-foreground/[0.07] text-muted-foreground min-w-5 rounded px-1.5 text-center font-sans text-xs leading-5 max-sm:hidden">
                /
              </kbd>
            </button>
            <ThemeToggleButton
              lined
              className="text-foreground/75 focus-visible:text-foreground -mr-[13px] size-11 sm:-mr-[11px] sm:size-10"
            />
          </div>
        </div>
        <HeaderLight />
      </header>
      <LeavingLight />

      <DesktopDock shown={docked} />
      <PhoneDock />

      {bar ? <CommandPalette request={bar} onClose={closeBar} /> : null}
    </>
  );
}
