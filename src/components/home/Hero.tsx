'use client';

import { heroConfig, socialLinks } from '@/config/Hero';
import { cn } from '@/lib/utils';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { ActionLink } from '../common/ActionLink';
import { gutterGrid } from '../common/Section';

/**
 * The portrait turns toward the cursor.
 *
 * ramx.in solves this with a 3x3 sprite sheet and swaps `background-position`
 * so the character's head genuinely faces the pointer. A photograph has no such
 * frames, so this approximates the read with three parts instead of one flat
 * tilt:
 *
 *  - the rotation pivots near the head rather than the centre of the frame, so
 *    it looks like the neck turning and not the whole card tipping
 *  - the image slides a few pixels toward the pointer, which is what sells the
 *    illusion, since a pure rotation reads as a tilt of a flat object
 *  - the magnitude eases off with distance, so a cursor at the far edge of a
 *    wide screen does not slam it into an extreme angle
 *
 * Driven from ONE rAF. Writing a style per pointermove event would schedule work
 * faster than the display can paint.
 */
function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // No hover on touch, so there is nothing to track.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;

    const apply = (x: number, y: number) => {
      frame.current = 0;
      const rect = node.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // Direction, saturating about two and a half portrait widths out.
      const clamp = (n: number) => Math.max(-1, Math.min(1, n));
      // Saturates one portrait width out, so a cursor anywhere near the face
      // reaches full deflection and the turn is actually visible. Past that the
      // direction stops changing and only the weight term below fades it back.
      const dx = clamp((x - cx) / rect.width);
      const dy = clamp((y - cy) / rect.height);

      // Magnitude, scaled by how close the cursor is. Without this the portrait
      // pins at its extreme angle for most of a wide screen and the effect reads
      // as broken rather than responsive. Close is full strength; far is a third
      // of it, which still points the head at the cursor.
      const reach = rect.width * 9;
      const near = Math.hypot(x - cx, y - cy) / reach;
      const weight = 0.35 + 0.65 * (1 - clamp(near));

      const ex = dx * weight;
      const ey = dy * weight;

      node.style.setProperty('--rx', `${-ey * 9}deg`);
      node.style.setProperty('--ry', `${ex * 13}deg`);
      // The lean. Rotation alone reads as tipping a flat photograph.
      node.style.setProperty('--lx', `${ex * 5}px`);
      node.style.setProperty('--ly', `${ey * 3}px`);
    };

    const reset = () => {
      frame.current = 0;
      node.style.setProperty('--rx', '0deg');
      node.style.setProperty('--ry', '0deg');
      node.style.setProperty('--lx', '0px');
      node.style.setProperty('--ly', '0px');
    };

    const onMove = (event: PointerEvent) => {
      if (frame.current) return;
      frame.current = requestAnimationFrame(() =>
        apply(event.clientX, event.clientY),
      );
    };

    const onLeave = () => {
      if (frame.current) cancelAnimationFrame(frame.current);
      reset();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);

    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="portrait group/avatar relative size-20 shrink-0 select-none sm:size-36"
      style={
        {
          '--rx': '0deg',
          '--ry': '0deg',
          '--lx': '0px',
          '--ly': '0px',
        } as React.CSSProperties
      }
    >
      <div className="portrait-inner relative size-full">
        <Image
          src={heroConfig.avatar}
          alt={heroConfig.name}
          fill
          priority
          sizes="144px"
          // Stands on the hairline below it and fades into it: see
          // `.portrait-cutout` in globals.css.
          className="portrait-cutout object-contain object-bottom"
        />
        {/* Dark mode only: a silver glint that travels along the cutout's
            outline. The outer span carries the glow, the inner one the mask,
            because a filter is applied before a mask on the same element. */}
        <span aria-hidden="true" className="portrait-glint">
          <span />
        </span>
      </div>
    </div>
  );
}

/** Email with a copy affordance, the way ramx.in presents it in the hero. */
function CopyEmail() {
  const [copied, setCopied] = useState(false);

  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(heroConfig.email);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          window.location.href = `mailto:${heroConfig.email}`;
        }
      }}
      className="group/mail text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1.5 text-sm transition-colors sm:min-h-0"
      aria-label={`Copy email address ${heroConfig.email}`}
    >
      <span className="font-mono">{heroConfig.email}</span>
      {/* Always visible rather than hover only: touch has no hover, so a
          hover-revealed affordance would be invisible to half the visitors. */}
      {copied ? (
        <Check className="text-foreground size-3.5" />
      ) : (
        <Copy className="size-3.5 opacity-50 transition-opacity group-hover/mail:opacity-100" />
      )}
    </button>
  );
}

/** The gutter label of a ledger row: same register as the Experience dates. */
function RowLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-muted-foreground col-span-2 font-mono text-[11px] leading-5 tracking-[0.14em] uppercase sm:col-span-1">
      {children}
    </p>
  );
}

/** Profiles as quiet text links, minus email, which has its own copy control. */
const profiles = socialLinks.filter((link) => link.href.startsWith('http'));

/**
 * The hero is the first entry of the index.
 *
 * The top of the page reads as one ruled ledger: a gutter of mono labels on
 * the left, hairlines between rows, the text column on the right. The hero's
 * rows (who, status, reach) use the same gutter and the same label register as
 * the Experience dates below, so hero, About and Experience are one system
 * rather than three blocks.
 *
 * The one bold move is the portrait: a cutout standing on the first hairline at
 * the right edge of the column, fading into it at the feet. That fade is the
 * page's transparency, done with the paper itself rather than a tint.
 *
 * Nothing here waits on a reveal; the name and the line paint at once.
 */
export function Hero() {
  const rule = 'border-border/70 border-b';

  return (
    <section className="mx-auto w-full max-w-3xl px-4 pt-7 pb-10 sm:pt-11 sm:pb-12">
      {/* Who: label in the gutter, name and line in the column, portrait
          standing on this row's rule. */}
      <div className={cn(gutterGrid, rule, 'gap-y-3')}>
        <RowLabel>{heroConfig.title}</RowLabel>
        <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-4 sm:col-span-1 sm:col-start-2 sm:gap-x-6">
          <div className="min-w-0 pb-6 sm:pb-8">
            <h1 className="text-foreground text-[1.75rem] leading-none font-bold tracking-[-0.03em] sm:text-[2.5rem]">
              {heroConfig.name}
            </h1>
            <p className="mt-4 max-w-[30rem] text-[17px] leading-relaxed font-medium tracking-tight text-balance sm:mt-5 sm:text-lg sm:leading-[1.6]">
              <span className="text-foreground">{heroConfig.line.lead}</span>{' '}
              <span className="text-muted-foreground">
                {heroConfig.line.rest}
              </span>
            </p>
          </div>
          <Portrait />
        </div>
      </div>

      {/* Status */}
      <div className={cn(gutterGrid, rule, 'gap-y-1 py-3')}>
        <RowLabel>Status</RowLabel>
        <p className="text-foreground col-span-2 flex items-center gap-2 text-sm leading-5 sm:col-span-1 sm:col-start-2">
          <span
            aria-hidden="true"
            className="size-1.5 shrink-0 rounded-full bg-emerald-500"
          />
          {heroConfig.availability}
        </p>
      </div>

      {/* Reach: the one primary action, then the quiet ways in. */}
      <div className={cn(gutterGrid, 'items-center gap-y-2 pt-4')}>
        <RowLabel>Reach</RowLabel>
        <div className="col-span-2 flex flex-wrap items-center gap-x-5 gap-y-3 sm:col-span-1 sm:col-start-2">
          <ActionLink
            href="/projects"
            icon={<ArrowUpRight className="size-3.5" aria-hidden="true" />}
          >
            See the work
          </ActionLink>
          <CopyEmail />
          <span className="flex items-center gap-4">
            {profiles.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1.5 text-sm transition-colors sm:min-h-0 [&>svg]:size-3.5 ${
                  // Icon only, so it needs its own touch width.
                  link.name === 'Twitter'
                    ? 'min-w-11 justify-center sm:min-w-0'
                    : ''
                }`}
              >
                {link.icon}
                {/* The X logo already reads as the name; a visible "X" beside
                    it read as the link twice. */}
                {link.name === 'Twitter' ? (
                  <span className="sr-only">X</span>
                ) : (
                  link.name
                )}
              </a>
            ))}
          </span>
        </div>
      </div>
    </section>
  );
}
