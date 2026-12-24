'use client';

import { navItemsForHost } from '@/config/Navbar';
import { type CommandBarRequest, onCommandBar } from '@/lib/commandBar';
import { useResumeHost } from '@/lib/useResumeHost';
import { ArrowUpRight } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';

import { AskMark } from './AskMark';
import { HostLink } from './HostLink';
import { DesktopDock, PhoneDock } from './NavDock';
import { ThemeToggleButton } from './ThemeSwitch';

const loadCommandBar = () =>
  import('./CommandPalette').then((m) => m.CommandPalette);
const CommandPalette = dynamic(loadCommandBar, { ssr: false });

export default function Header() {
  const [bar, setBar] = useState<CommandBarRequest | null>(null);
  const onResumeHost = useResumeHost();
  // Only what a visitor may want at once. The sections are in the dock and the
  // command bar, and repeating them here was noise (owner).
  const links = navItemsForHost(onResumeHost).filter(
    (item) => item.href === '/#contact',
  );
  const showResume = !onResumeHost;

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
        className="border-border sticky top-0 z-50 w-full border-b transition-[opacity,transform] duration-300 sm:data-[docked=true]:pointer-events-none sm:data-[docked=true]:-translate-y-full sm:data-[docked=true]:opacity-0"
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
            {/* The shortcut lives in the trigger, so a visitor learns the key
                by looking at the button. Phones get the mark alone. */}
            <button
              onClick={() => setBar({})}
              className="sm:border-border text-foreground/85 hover:text-foreground sm:hover:border-foreground/30 inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-full text-[13px] transition-colors sm:h-9 sm:border sm:pr-2 sm:pl-3"
              aria-label="Open the command bar"
              aria-keyshortcuts="/ Control+K Meta+K"
              title="Jump anywhere, or say hi"
            >
              <AskMark className="size-[18px] sm:size-3.5" />
              <span className="max-sm:hidden">Ask</span>
              <kbd className="bg-muted border-border/70 rounded border px-1.5 font-mono text-xs leading-[18px] max-sm:hidden">
                /
              </kbd>
            </button>
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <DesktopDock shown={docked} />
      <PhoneDock />

      {bar ? <CommandPalette request={bar} onClose={closeBar} /> : null}
    </>
  );
}
