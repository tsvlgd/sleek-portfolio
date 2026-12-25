'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * A sentence whose words light up, one after another, as it moves toward the
 * middle of the screen, from either direction. Scrolling down into it or back
 * up into it both light it; moving away dims it again from the end.
 *
 * Symmetric on purpose: About sits near the top, so a visitor rarely scrolls
 * down into it, but often comes back up to it.
 *
 * Starts fully lit, so the server render, a visitor without JS and anyone with
 * reduced motion all read the sentence normally. The first two clauses keep
 * their tones: `lead` in ink, `tail` in the supporting grey. Phrases listed in
 * `accents` are set in the hero's thin italic, in the tone they already have.
 */
export function ScrollLitText({
  lead,
  tail,
  accents = [],
  className,
}: {
  lead: string;
  tail: string;
  accents?: readonly string[];
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const count = `${lead}${tail}`.split(' ').length;
  /** How many words are lit. A whole number, so most scroll frames render
   * nothing. */
  const [lit, setLit] = useState(count);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Fully lit within 12% of the viewport's middle, dark by 50% away.
      const distance = Math.abs(r.top + r.height / 2 - vh / 2) / vh;
      const share = Math.min(1, Math.max(0, 1 - (distance - 0.12) / 0.38));
      setLit(Math.round(share * count));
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
  }, [count]);

  // Split once over the whole sentence, so the comma that opens `tail` stays
  // attached to the word before it; tone is decided by position.
  const sentence = `${lead}${tail}`;
  const ranges = accents.map((phrase) => {
    const from = sentence.indexOf(phrase);
    return [from, from + phrase.length];
  });
  let offset = 0;
  const words = sentence.split(' ').map((w) => {
    const at = offset;
    const word = {
      w,
      lead: at < lead.length,
      accent: ranges.some(([from, to]) => at >= from && at < to),
    };
    offset += w.length + 1;
    return word;
  });

  return (
    <p ref={ref} className={className}>
      {words.map(({ w, lead: isLead, accent }, i) => {
        const on = i < lit;
        return (
          <span
            key={i}
            className={`transition-colors duration-500 ease-out ${accent ? 'font-accent text-[1.24em] leading-none' : ''} ${
              on
                ? isLead
                  ? 'text-foreground'
                  : 'text-muted-foreground'
                : 'text-foreground/15'
            }`}
          >
            {w}{' '}
          </span>
        );
      })}
    </p>
  );
}
