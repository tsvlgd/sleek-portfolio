'use client';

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
import { HostLink } from './HostLink';
import { ThemeToggleButton } from './ThemeSwitch';

/**
 * Navigation B, the dock (preview).
 *
 * Desktop: the header carries the full bar at the top of the page. Once the
 * visitor scrolls, it folds away and this small floating dock takes over, with
 * icons that grow under the cursor and a label below the one in focus.
 * Phones: a dock pinned to the bottom of the screen, within thumb reach.
 *
 * The current section is lit with a dot. It is read from the page itself, so
 * it only applies on the home page; elsewhere Home is the lit item.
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

/** Which part of the home page is in view. */
function useActiveSection(): string {
  const pathname = usePathname();
  const [active, setActive] = useState('home');

  useEffect(() => {
    if (pathname !== '/') {
      setActive('home');
      return;
    }
    const read = () => {
      // The section whose top has passed the upper third of the screen.
      const line = window.innerHeight * 0.35;
      let current = 'home';
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current === 'about' ? 'home' : current);
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, [pathname]);

  return active;
}

function DockLink({
  item,
  active,
  size = 'md',
}: {
  item: DockItem;
  active: boolean;
  size?: 'md' | 'lg';
}) {
  const Icon = item.icon;
  return (
    <HostLink
      href={item.href}
      aria-label={item.label}
      aria-current={active ? 'true' : undefined}
      data-dock-item=""
      className={cn(
        'group/dock relative flex items-center justify-center rounded-xl transition-colors',
        'text-muted-foreground hover:text-foreground focus-visible:text-foreground',
        size === 'md' ? 'size-10' : 'size-11',
        active && 'text-foreground',
      )}
    >
      <Icon className={size === 'md' ? 'size-[18px]' : 'size-5'} />
      {active ? (
        <span
          aria-hidden="true"
          className="bg-brand absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full"
        />
      ) : null}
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

const dockSurface =
  'border-border flex items-center gap-0.5 rounded-2xl border bg-[color-mix(in_oklab,var(--background)_72%,transparent)] p-1.5 shadow-[0_14px_34px_-14px_rgb(0_0_0/0.45)] backdrop-blur-xl';

/** Desktop: the floating dock that replaces the header once scrolled. */
export function DesktopDock({ shown }: { shown: boolean }) {
  const active = useActiveSection();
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
        />
      ))}
      <span aria-hidden="true" className="bg-border mx-1 h-6 w-px" />
      <DockLink
        item={{
          label: 'Resume',
          href: '/resume',
          section: 'resume',
          icon: FileText,
        }}
        active={false}
      />
      <ThemeToggleButton className="size-10 rounded-xl sm:size-10" />
    </nav>
  );
}

/** Phones: the dock pinned to the bottom of the screen. */
export function PhoneDock() {
  const active = useActiveSection();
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
          size="lg"
        />
      ))}
    </nav>
  );
}
