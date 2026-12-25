'use client';

import { useEffect, useRef } from 'react';

const CELL = 56;
/** Seconds to close about two thirds of the distance. Slow on purpose: it
 * should be felt, not watched. */
const EASE_TIME = 0.45;

/**
 * The light behind the page. It drifts after the pointer; on a scroll it lets go
 * of the pointer and settles beside the section in view, on alternate sides, so
 * a touch screen gets it too. The loop runs only while it is moving.
 *
 * The wash is the scroll effect: a glow in the theme's own colour, blue on paper
 * and amber on black, that belongs to the section in view. None over the hero,
 * then a small shift and change of size at each section. It is a CSS
 * transition, so it runs off the main thread and rests between sections.
 */
export function FieldLight() {
  const ref = useRef<HTMLDivElement>(null);
  const washRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = ref.current;
    const wash = washRef.current;
    const grid = light?.firstElementChild as HTMLElement | null;
    if (!light || !wash || !grid) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const at = { x: window.innerWidth * 0.7, y: window.innerHeight * 0.3 };
    const to = { ...at };
    let frame = 0;
    let last = 0;

    const draw = () => {
      light.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
      // The page's grid starts at the corner of the screen; cancel out what the
      // light has moved, one cell at a time.
      const half = light.offsetWidth / 2;
      const slip = (v: number) => (-(v - half) % CELL).toFixed(1);
      grid.style.transform = `translate3d(${slip(at.x)}px, ${slip(at.y)}px, 0)`;
    };
    const step = (now: number) => {
      const share =
        1 - Math.exp(-Math.min(0.05, (now - last) / 1000) / EASE_TIME);
      last = now;
      at.x += (to.x - at.x) * share;
      at.y += (to.y - at.y) * share;
      draw();
      frame =
        Math.hypot(to.x - at.x, to.y - at.y) < 0.5
          ? 0
          : requestAnimationFrame(step);
    };
    const aim = (x: number, y: number) => {
      to.x = x;
      to.y = y;
      light.style.opacity = '1';
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') aim(event.clientX, event.clientY);
    };
    // Which section is in view comes from an observer, so a scroll reads no
    // layout. The band is the middle of the screen.
    const sections = [...document.querySelectorAll('main section')];
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting);
        if (!seen) return;
        const index = sections.indexOf(seen.target);
        // Opposite sides, so the two never pile up in one place.
        const right = index % 2 === 1;
        const side = right ? 0.3 : 0.7;
        wash.toggleAttribute('data-on', index > 0);
        wash.style.transform = right
          ? 'translateX(var(--wash-shift)) scale(1.12)'
          : 'translateX(calc(var(--wash-shift) * -1)) scale(0.94)';
        aim(window.innerWidth * side, window.innerHeight * 0.45);
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    sections.forEach((section) => observer.observe(section));

    draw();
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <>
      <div ref={washRef} aria-hidden="true" className="field-wash" />
      <div ref={ref} aria-hidden="true" className="field-light">
        <span />
      </div>
    </>
  );
}
