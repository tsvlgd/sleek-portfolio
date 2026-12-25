'use client';

import { useLayoutEffect, useRef } from 'react';

/** The lane the wire runs down, between the thread and the text. */
const LANE = [13.5, 15, 12.5];

/**
 * The wire of an open project. It leaves the entry's own hairline, runs down
 * beside the panel and bends into each part marked `data-part`.
 *
 * The parts are laid out at their final places while the panel is still
 * folded, so one measurement on opening is enough; drawing it, its pulse and
 * drawing it back are CSS.
 */
export function PanelWire({ open }: { open: boolean }) {
  const ref = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const svg = ref.current;
    const entry = svg?.parentElement;
    if (!open || !svg || !entry) return;

    const parts = [...entry.querySelectorAll<HTMLElement>('[data-part]')];
    const [main, pulse, ...branches] = svg.querySelectorAll('path');

    const measure = () => {
      const { top } = entry.getBoundingClientRect();
      const end = parseFloat(
        getComputedStyle(entry.parentElement!).paddingLeft,
      );
      const lane = end / 32;
      const ys = parts.map((part) => {
        const box = part.getBoundingClientRect();
        const line = parseFloat(getComputedStyle(part).lineHeight);
        const height = part.dataset.part === 'row' ? box.height : line;
        return Math.round(box.top - top + height / 2);
      });

      const stub = `M${8 * lane} 14`;
      let run = `${stub}C${14 * lane} 14 ${LANE[0] * lane} 18 ${LANE[0] * lane} 30`;
      ys.forEach((y, i) => {
        const x = LANE[i % 3] * lane;
        const next = LANE[(i + 1) % 3] * lane;
        const bend = `C${x} ${y - 4} ${x + 3} ${y} ${end - 7} ${y}`;
        const leave = y - 14;
        const last = i === ys.length - 1;
        run += `L${x} ${leave}`;
        if (last) run += bend;
        else {
          branches[i]?.setAttribute('d', `M${x} ${leave}${bend}`);
          run += `C${x} ${leave + 12} ${next} ${leave + 10} ${next} ${leave + 24}`;
        }
      });
      main.setAttribute('d', run);
      pulse.setAttribute('d', run);
    };

    measure();
    // Fonts, a rotated phone, a resized window.
    const resized = new ResizeObserver(measure);
    parts.forEach((part) => resized.observe(part));
    return () => resized.disconnect();
  }, [open]);

  return (
    <svg ref={ref} aria-hidden="true" className="panel-wire">
      <path className="wire" pathLength={1} />
      <path className="wire-pulse" pathLength={1} />
      <path className="wire wire-branch" pathLength={1} />
      <path className="wire wire-branch" pathLength={1} />
    </svg>
  );
}
