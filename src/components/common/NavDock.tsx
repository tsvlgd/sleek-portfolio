'use client';

import { openCommandBar } from '@/lib/commandBar';
import { useResumeHost } from '@/lib/useResumeHost';
import { cn } from '@/lib/utils';
import {
  Briefcase,
  FileText,
  FolderGit2,
  House,
  Layers,
  Mail,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import Github from '../svgs/Github';
import { AskMark } from './AskMark';
import { HostLink } from './HostLink';
import { ThemeToggleButton } from './ThemeSwitch';

/**
 * Navigation B, the dock. Owner approved as it is: do not restyle it.
 *
 * Desktop: the header carries the full bar at the top of the page. Once the
 * visitor scrolls, it folds away and this small floating dock takes over, with
 * icons that grow under the cursor and a label below the one in focus.
 * Phones: a dock pinned to the bottom of the screen, within thumb reach.
 *
 * The current section is lit with a dot. It is read from the page itself, so
 * it only applies on the home page; elsewhere Home is the lit item, for the eye
 * only: it is not announced as the current page there.
 */

type DockItem = {
  label: string;
  href: string;
  section: string;
  icon: React.ComponentType<{ className?: string }>;
};

const ITEMS: DockItem[] = [
  { label: 'Home', href: '/', section: 'home', icon: House },
  {
    label: 'Experience',
    href: '/#experience',
    section: 'experience',
    icon: Briefcase,
  },
  {
    label: 'Projects',
    href: '/#projects',
    section: 'projects',
    icon: FolderGit2,
  },
  { label: 'Stack', href: '/#stack', section: 'stack', icon: Layers },
  { label: 'GitHub', href: '/#github', section: 'github', icon: Github },
  { label: 'Contact', href: '/#contact', section: 'contact', icon: Mail },
];

const PHONE = ['home', 'experience', 'projects', 'github', 'contact'];
const SECTIONS = [
  'about',
  'experience',
  'projects',
  'stack',
  'github',
  'contact',
];

/** True on the home page itself. The resume host answers `/` with the resume. */
function useOnHome(): boolean {
  const onResumeHost = useResumeHost();
  return usePathname() === '/' && !onResumeHost;
}

/** Which part of the home page is in view. */
function useActiveSection(): string {
  const onHome = useOnHome();
  const [active, setActive] = useState('home');

  useEffect(() => {
    if (!onHome) {
      setActive('home');
      return;
    }
    let address = window.location.hash;
    let followed = address.slice(1);
    const read = () => {
      // The command palette changes the address without a click or an event.
      if (window.location.hash !== address) {
        address = window.location.hash;
        followed = address.slice(1);
      }
      // The section whose top has passed the upper third of the screen.
      const line = window.innerHeight * 0.35;
      let current = 'home';
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // On tall screens the page ends before the last sections reach the line,
      // so several jumps stop at the same place. There the link the visitor
      // followed decides, and a plain scroll to the end means the last section.
      const end = document.body.getBoundingClientRect().bottom;
      if (window.scrollY > 0 && end <= window.innerHeight + 2) {
        const reached = SECTIONS.indexOf(current);
        const asked = SECTIONS.indexOf(followed);
        current = SECTIONS[asked >= reached ? asked : SECTIONS.length - 1];
      }
      setActive(current === 'about' ? 'home' : current);
    };
    // Read from the click, since two jumps that stop at the same place cause no
    // scroll, and the address changes only after the click.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a');
      if (!link?.hash) return;
      // The last jump may have changed the address with no scroll to notice it.
      // Left unread, it would override this click with the previous one.
      address = window.location.hash;
      followed = link.hash.slice(1);
      read();
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    window.addEventListener('hashchange', read);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
      window.removeEventListener('hashchange', read);
      document.removeEventListener('click', onClick);
    };
  }, [onHome]);

  return active;
}

function DockLink({
  item,
  active,
  current = active,
  size = 'md',
}: {
  item: DockItem;
  active: boolean;
  /** Lit and announced are the same thing, except away from the home page. */
  current?: boolean;
  size?: 'md' | 'lg';
}) {
  const Icon = item.icon;
  return (
    <HostLink
      href={item.href}
      aria-label={item.label}
      aria-current={current ? 'true' : undefined}
      data-active={active ? '' : undefined}
      data-dock-item=""
      className={cn(
        'group/dock relative flex items-center justify-center rounded-xl transition-colors',
        'text-muted-foreground hover:text-foreground focus-visible:text-foreground',
        size === 'md' ? 'size-10' : 'size-11',
        active && 'text-foreground',
      )}
    >
      <Icon className={size === 'md' ? 'size-[18px]' : 'size-5'} />
      {size === 'md' ? (
        <span
          aria-hidden="true"
          className="bg-foreground text-background pointer-events-none absolute top-full mt-3 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap opacity-0 transition-opacity group-hover/dock:opacity-100 group-focus-visible/dock:opacity-100"
        >
          {item.label}
        </span>
      ) : null}
    </HostLink>
  );
}

/**
 * The dot under the current section. One dot per dock that travels between the
 * icons, so a change of section reads as movement rather than a blink.
 */
function DockMarker({ active }: { active: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const dot = ref.current;
    const dock = dot?.parentElement;
    if (!dot || !dock) return;
    const place = () => {
      const item = dock.querySelector<HTMLElement>('[data-active]');
      // No icon for this section (Stack, on phones), or a dock that this
      // screen size hides and so has no layout to measure.
      if (!item?.offsetWidth) {
        dot.style.opacity = '0';
        return;
      }
      const x = item.offsetLeft + item.offsetWidth / 2;
      dot.style.transform = `translateX(${x}px)`;
      dot.style.opacity = '1';
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(dock);
    return () => observer.disconnect();
  }, [active]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="bg-brand pointer-events-none absolute bottom-2 left-0 -ml-0.5 size-1 rounded-full opacity-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    />
  );
}

/** `zoom: 0.9` holds the docks at the size the owner approved: they were drawn
 * when the whole site rendered at 90%, and the rest of the page has grown since
 * while they have not. */
const dockSurface =
  'glass [zoom:0.9] flex items-center gap-0.5 rounded-2xl p-1.5';

/** Desktop: the floating dock that replaces the header once scrolled. */
export function DesktopDock({ shown }: { shown: boolean }) {
  const active = useActiveSection();
  // The resume host shows nothing but the resume, so its own entry is dropped
  // there, as `navItemsForHost` does for the header.
  const onResumeHost = useResumeHost();
  const onHome = useOnHome();
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  // The dock magnification: each icon grows with the cursor's closeness.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = () =>
      Array.from(node.querySelectorAll<HTMLElement>('[data-dock-item]'));

    const onMove = (event: PointerEvent) => {
      if (frame.current) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        for (const el of items()) {
          const rect = el.getBoundingClientRect();
          const dx = Math.abs(event.clientX - (rect.left + rect.width / 2));
          const scale = 1 + 0.3 * Math.max(0, 1 - dx / 64);
          el.style.transform = `scale(${scale})`;
        }
      });
    };
    const onLeave = () => {
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = 0;
      for (const el of items()) el.style.transform = '';
    };
    node.addEventListener('pointermove', onMove);
    node.addEventListener('pointerleave', onLeave);
    return () => {
      node.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <nav
      ref={ref}
      aria-label="Site"
      inert={!shown}
      className={cn(
        dockSurface,
        'fixed top-3 left-1/2 z-50 hidden -translate-x-1/2 transition-[opacity,transform] duration-300 sm:flex',
        '[&_[data-dock-item]]:origin-[50%_30%] [&_[data-dock-item]]:transition-transform [&_[data-dock-item]]:duration-150',
        shown
          ? 'translate-y-0 scale-100 opacity-100'
          : 'pointer-events-none -translate-y-4 scale-95 opacity-0',
      )}
    >
      {ITEMS.map((item) => (
        <DockLink
          key={item.section}
          item={item}
          active={active === item.section}
          current={onHome && active === item.section}
        />
      ))}
      <span aria-hidden="true" className="bg-border mx-1 h-6 w-px" />
      {onResumeHost ? null : (
        <DockLink
          item={{
            label: 'Resume',
            href: '/resume',
            section: 'resume',
            icon: FileText,
          }}
          active={false}
        />
      )}
      {/* The bar's button folds away with the header, so the dock carries it. */}
      <button
        type="button"
        data-dock-item=""
        onClick={() => openCommandBar()}
        aria-label="Open the command bar"
        className="group/dock text-foreground/85 hover:text-foreground focus-visible:text-foreground relative flex size-10 items-center justify-center rounded-xl transition-colors"
      >
        <AskMark className="size-[18px]" />
        <span
          aria-hidden="true"
          className="bg-foreground text-background pointer-events-none absolute top-full mt-3 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap opacity-0 transition-opacity group-hover/dock:opacity-100 group-focus-visible/dock:opacity-100"
        >
          Go anywhere or ask, press /
        </span>
      </button>
      <ThemeToggleButton className="size-10 rounded-xl sm:size-10" />
      <DockMarker active={active} />
    </nav>
  );
}

/** Phones: the dock pinned to the bottom of the screen. */
export function PhoneDock() {
  const active = useActiveSection();
  const onHome = useOnHome();
  return (
    <nav
      aria-label="Site"
      className={cn(
        dockSurface,
        'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 sm:hidden',
      )}
    >
      {ITEMS.filter((item) => PHONE.includes(item.section)).map((item) => (
        <DockLink
          key={item.section}
          item={item}
          active={active === item.section}
          current={onHome && active === item.section}
          size="lg"
        />
      ))}
      <DockMarker active={active} />
    </nav>
  );
}
