'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

const LETTER_MS = 30;

/**
 * The machine's half of the wordmark: a grey caret after the cursive name. When
 * a header control is pointed at or focused, it types that control's path
 * (`data-path`), and takes it back afterwards. On the resume page it rests on
 * the page's own path.
 *
 * Decorative, so hidden from assistive technology. It is absolutely placed in
 * the empty stretch beside the name and written straight to the DOM: nothing
 * moves, nothing renders, and no timer runs unless letters are left to type.
 */
export function HeaderCaret() {
  const ref = useRef<HTMLSpanElement>(null);
  const rest = usePathname() === '/resume' ? '/resume' : '';

  useEffect(() => {
    const text = ref.current;
    const header = text?.closest('header');
    if (!text || !header) return;

    text.textContent = rest;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const wide = window.matchMedia('(min-width: 40rem) and (hover: hover)');
    let timer = 0;
    let goal = rest;

    const step = () => {
      timer = 0;
      const now = text.textContent ?? '';
      if (now === goal) return;
      // Back up to where the two words part, then type the rest.
      text.textContent = goal.startsWith(now)
        ? goal.slice(0, now.length + 1)
        : now.slice(0, -1);
      timer = window.setTimeout(step, LETTER_MS);
    };
    const go = (path: string) => {
      goal = path;
      if (!timer) timer = window.setTimeout(step, LETTER_MS);
    };
    const pathOf = (target: EventTarget | null) =>
      (target as Element | null)?.closest?.<HTMLElement>('[data-path]')?.dataset
        .path ?? rest;

    const enter = (event: Event) => {
      if (wide.matches) go(pathOf(event.target));
    };
    const leave = (event: PointerEvent | FocusEvent) =>
      go(wide.matches ? pathOf(event.relatedTarget) : rest);

    header.addEventListener('pointerover', enter);
    header.addEventListener('focusin', enter);
    header.addEventListener('pointerout', leave);
    header.addEventListener('focusout', leave);
    return () => {
      clearTimeout(timer);
      header.removeEventListener('pointerover', enter);
      header.removeEventListener('focusin', enter);
      header.removeEventListener('pointerout', leave);
      header.removeEventListener('focusout', leave);
    };
  }, [rest]);

  return (
    <span aria-hidden="true" className="header-caret">
      <span ref={ref} className="max-sm:hidden" />
      <span className="header-caret-bar" />
    </span>
  );
}

/**
 * Light along the header's lower edge that follows the pointer. One element
 * moved by transform and shown by opacity, and only while a mouse is over the
 * header.
 */
export function HeaderLight() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const light = ref.current;
    const header = light?.closest('header');
    if (!light || !header) return;
    let frame = 0;
    let x = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      x = event.clientX;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        light.style.transform = `translateX(${x}px)`;
        light.style.opacity = '1';
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      light.style.opacity = '0';
    };
    header.addEventListener('pointermove', move);
    header.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      header.removeEventListener('pointermove', move);
      header.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <span aria-hidden="true" className="header-light-track">
      <span ref={ref} className="header-light" />
    </span>
  );
}

const PASS_MS = 800;
/** A page that has not come by now is not coming: the light gives up. */
const GIVE_UP_MS = 10_000;

/**
 * What a visitor sees on the way out. Two small signals, both given by watching
 * clicks, never by holding one back.
 *
 * - To the resume or back, in the same tab: a light runs along the header's
 *   lower edge until the page is there, and always finishes its pass.
 * - A tap on a link that leaves: its arrow slides once. A pointer gets this
 *   from the stylesheet, on hover.
 */
export function LeavingLight() {
  const ref = useRef<HTMLSpanElement>(null);
  const runRef = useRef<Animation | null>(null);
  const pathname = usePathname();

  // The page is there: let the pass under way be the last.
  useEffect(() => {
    const run = runRef.current;
    const pass = run?.effect?.getComputedTiming().currentIteration;
    if (pass === null || pass === undefined) return;
    run?.effect?.updateTiming({ iterations: pass + 1 });
    runRef.current = null;
  }, [pathname]);

  useEffect(() => {
    const light = ref.current;
    if (!light || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    let giveUp = 0;
    const stop = () => {
      clearTimeout(giveUp);
      runRef.current?.cancel();
      runRef.current = null;
    };

    const onClick = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey) return;
      if (event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.<HTMLAnchorElement>(
        'a[href]',
      );
      if (!link || link.target || link.hasAttribute('download')) return;
      if (!link.protocol.startsWith('http')) return;
      const here = location;
      if (link.host === here.host && link.pathname === here.pathname) return;

      stop();
      const header = document.querySelector('header[data-site-chrome]');
      const edge = header?.hasAttribute('inert')
        ? 0
        : (header?.getBoundingClientRect().bottom ?? 1) - 1;
      light.style.top = `${Math.max(0, edge)}px`;
      runRef.current = light.animate(
        [
          { transform: 'translateX(-100%)', opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { opacity: 1, offset: 0.8 },
          { transform: 'translateX(100vw)', opacity: 0 },
        ],
        { duration: PASS_MS, iterations: Infinity, easing: 'ease-in-out' },
      );
      giveUp = window.setTimeout(stop, GIVE_UP_MS);
    };

    const onPress = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return;
      const glyphs = (event.target as Element)
        .closest?.('a')
        ?.querySelectorAll('.link-arrow > span');
      if (glyphs?.length !== 2) return;
      const timing = {
        duration: 250,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      };
      glyphs[0].animate(
        { transform: ['none', 'translate(105%, -105%)'] },
        timing,
      );
      glyphs[1].animate(
        { transform: ['translate(-105%, 105%)', 'none'] },
        timing,
      );
    };

    document.addEventListener('click', onClick);
    document.addEventListener('pointerdown', onPress, { passive: true });
    // Back from the browser's cache, a page returns as it was left.
    addEventListener('pageshow', stop);
    return () => {
      stop();
      document.removeEventListener('click', onClick);
      document.removeEventListener('pointerdown', onPress);
      removeEventListener('pageshow', stop);
    };
  }, []);

  return <span ref={ref} aria-hidden="true" className="leaving-light" />;
}
