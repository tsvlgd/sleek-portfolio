'use client';

import 'lenis/dist/lenis.css';
import { usePathname } from 'next/navigation';
import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

type ScrollContextValue = {
  /** 0 at the top of the document, 1 at the bottom. */
  progress: number;
  scrollToId: (id: string) => void;
  scrollToTop: () => void;
};

const ScrollContext = createContext<ScrollContextValue>({
  progress: 0,
  scrollToId: () => {},
  scrollToTop: () => {},
});

export const useScroll = () => useContext(ScrollContext);

type LenisInstance = InstanceType<typeof import('lenis').default>;
type Motion = {
  lenis: LenisInstance;
  gsap: typeof import('gsap').gsap;
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
};

/**
 * Clears the sticky 56px header plus a little air, for the native fallback
 * only: `window.scrollTo` ignores scroll margins, Lenis does not.
 */
const HEADER_OFFSET = -72;

/**
 * Smooth scrolling with Lenis and scroll reveals with GSAP ScrollTrigger.
 *
 * Both are imported dynamically once the browser is idle after first paint, so
 * neither is in the critical bundle and neither can delay the hero. Reduced
 * motion skips them entirely and the page keeps native scrolling.
 *
 * An earlier Lenis setup here left the page unscrollable: Lenis prevented the
 * wheel event but nothing drove its frame loop, so the scroll was never
 * applied. Here GSAP's ticker drives `lenis.raf` on every frame, which is the
 * integration the Lenis docs give for ScrollTrigger, and the native scroll
 * position stays the source of truth (Lenis writes to it), so `scroll` events,
 * anchors and the progress value below keep working.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(0);
  const motion = useRef<Motion | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };

    // Passive listener, coalesced into one rAF so a scroll never queues more
    // than a single React update per frame.
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Load the motion layer once, when idle.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    let tick: ((time: number) => void) | null = null;

    const start = async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] =
        await Promise.all([
          import('lenis'),
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({
        // No offset: Lenis honours each section's `scroll-mt-20`, which
        // already clears the header. Adding one here doubled the gap.
        anchors: true,
        // Wheel and trackpad are smoothed; touch keeps the platform's own
        // momentum, which is what phones already do well.
        syncTouch: false,
        stopInertiaOnNavigate: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      motion.current = { lenis, gsap, ScrollTrigger };
      reveal(motion.current);
    };

    // Safari has no requestIdleCallback; a short timeout is the fallback.
    const hasIdle = typeof window.requestIdleCallback === 'function';
    const idle = hasIdle
      ? window.requestIdleCallback(() => void start(), { timeout: 1500 })
      : setTimeout(() => void start(), 300);

    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idle as number);
      else clearTimeout(idle);
      const current = motion.current;
      if (current) {
        if (tick) current.gsap.ticker.remove(tick);
        current.ScrollTrigger.getAll().forEach((t) => t.kill());
        current.lenis.destroy();
        motion.current = null;
      }
    };
  }, []);

  // Client navigation renders new sections: rescan them for reveals.
  useEffect(() => {
    const current = motion.current;
    if (!current) return;
    const id = requestAnimationFrame(() => reveal(current));
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  const scrollToId = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (motion.current) {
      motion.current.lenis.scrollTo(target);
      return;
    }
    const top =
      target.getBoundingClientRect().top + window.scrollY + HEADER_OFFSET;
    window.scrollTo({ top });
  }, []);

  const scrollToTop = useCallback(() => {
    if (motion.current) {
      motion.current.lenis.scrollTo(0);
      return;
    }
    // No `behavior` here or above: the stylesheet decides, and it turns smooth
    // scrolling off under reduced motion.
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <ScrollContext.Provider value={{ progress, scrollToId, scrollToTop }}>
      {children}
    </ScrollContext.Provider>
  );
}

/**
 * Gentle reveal for everything marked `data-reveal` that starts below the
 * fold: 16px up and a fade, staggered when several enter together, once.
 * Anything already on screen is left alone, so nothing visible ever blinks.
 */
function reveal({ gsap, ScrollTrigger }: Motion) {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());

  const fold = window.innerHeight;
  const items = Array.from(
    document.querySelectorAll<HTMLElement>('[data-reveal]'),
  ).filter((el) => el.getBoundingClientRect().top > fold);
  if (!items.length) return;

  // Opacity only, never `autoAlpha`: that also sets `visibility: hidden`, which
  // takes every link that has not scrolled into view yet out of the tab order.
  // Tabbing to one scrolls it into view, and that triggers its reveal.
  gsap.set(items, { opacity: 0, y: 16 });
  ScrollTrigger.batch(items, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.06,
        overwrite: true,
      }),
  });
  ScrollTrigger.refresh();
}
