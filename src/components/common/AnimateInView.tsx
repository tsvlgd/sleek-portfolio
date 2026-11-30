'use client';

import { cn } from '@/lib/utils';
import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react';

type AnimateInViewProps = {
  children: ReactNode;
  className?: string;
  /** Negative bottom margin: reveal once the element is this far INTO view. */
  rootMargin?: string;
  as?: 'div' | 'section' | 'li' | 'article';
  /** Used to drive the stagger index: `style={{ '--i': index }}`. */
  style?: CSSProperties;
};

/**
 * Where the element sits relative to the viewport. `below` and `above` are
 * both hidden; the difference is which side it eases in from next time.
 */
type Placement = 'below' | 'in' | 'above';

/**
 * Scroll reveal in both directions.
 *
 * Scrolling down, an element eases up into place from below. Scrolling back
 * up, it eases down into place from above, because it left through the top
 * edge. The movement is a short CSS transition on transform and opacity, so
 * there is no animation library and no scroll listener: one observer per
 * element toggles a class and a data attribute, and the browser does the rest.
 *
 * The distance is kept small on purpose. Big entrance animations that replay
 * on every pass are what makes a page feel janky; a 14px drift reads as
 * motion without getting in the way of reading.
 */
export function AnimateInView({
  children,
  className,
  rootMargin = '0px 0px -40px 0px',
  as: Tag = 'div',
  style,
}: AnimateInViewProps) {
  const ref = useRef<HTMLElement>(null);
  const [placement, setPlacement] = useState<Placement>('below');

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // No observer support: show content immediately rather than leaving it
    // permanently at opacity 0.
    if (typeof IntersectionObserver === 'undefined') {
      setPlacement('in');
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPlacement('in');
          return;
        }
        // Out of view: remember the edge it left through, so the next entry
        // comes from the matching side.
        const top = entry.rootBounds?.top ?? 0;
        setPlacement(entry.boundingClientRect.top < top ? 'above' : 'below');
      },
      { rootMargin, threshold: 0 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <Tag
      // The polymorphic `Tag` union gives TS an intersection of element ref
      // types; a single HTMLElement ref is the only thing we actually need.
      ref={ref as unknown as React.Ref<never>}
      style={style}
      data-from={placement === 'above' ? 'above' : undefined}
      className={cn(
        'animate-in-up-on-view',
        placement === 'in' && 'in-view',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
