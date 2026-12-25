'use client';

import { cn } from '@/lib/utils';
import { ArrowUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { useScroll } from './SmoothScroll';

const RADIUS = 13;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Fixed scroll to top with a progress ring, pinned bottom right.
 *
 * The ring is written straight to the circle, at most once per frame, so a
 * scroll renders no React. State changes only when the button comes or goes.
 *
 * Hidden until there is somewhere to scroll back to, and the label is not
 * rendered twice for screen readers: the button itself is the control.
 *
 * On phones it sits level with the bottom dock, in the corner beside it, not
 * stacked above it (owner): the dock's bottom offset plus 4px, which centres
 * the 44px button on the dock's 52px. The dock is centred and under 200px wide,
 * so the two never touch, even at 360px.
 */
export function ScrollTopButton() {
  const { scrollToTop } = useScroll();
  const [visible, setVisible] = useState(false);
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (ring.current)
        ring.current.style.strokeDashoffset = `${CIRCUMFERENCE * (1 - progress)}`;
      setVisible(progress > 0.02);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <button
      onClick={scrollToTop}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      title="Back to top"
      className={cn(
        'glass group text-foreground fixed right-4 bottom-[calc(max(1rem,env(safe-area-inset-bottom))_*_0.9_+_4px)] z-40 flex size-11 cursor-pointer items-center justify-center rounded-full transition-[opacity,translate,scale] duration-300 sm:right-8 sm:bottom-8',
        !visible && 'pointer-events-none translate-y-2 scale-90 opacity-0',
      )}
    >
      <svg
        viewBox="0 0 32 32"
        className="absolute -inset-px size-11 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="16"
          cy="16"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
        <circle
          ref={ring}
          cx="16"
          cy="16"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
      </svg>
      <ArrowUp className="relative size-4 transition-transform group-hover:-translate-y-0.5" />
    </button>
  );
}
