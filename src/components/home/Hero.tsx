'use client';

import { heroConfig, socialLinks } from '@/config/Hero';
import { cn } from '@/lib/utils';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { ActionLink } from '../common/ActionLink';
import { gutterGrid } from '../common/Section';

/**
 * The portrait turns toward the cursor, or toward the finger on a phone.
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
 * On touch screens there is no hover, so the face follows the finger while it
 * is on the screen (including while scrolling) and settles back on release.
 *
 * Driven from ONE rAF. Writing a style per pointermove event would schedule work
 * faster than the display can paint.
 */
function Portrait({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;

    const apply = (x: number, y: number) => {
      frame.current = 0;
      const rect = node.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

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

      // Strong enough to read as the head turning at the portrait's new size;
      // the earlier 13 degrees and 5px went unnoticed.
      node.style.setProperty('--rx', `${-ey * 12}deg`);
      node.style.setProperty('--ry', `${ex * 22}deg`);
      // The lean. Rotation alone reads as tipping a flat photograph.
      node.style.setProperty('--lx', `${ex * 12}px`);
      node.style.setProperty('--ly', `${ey * 6}px`);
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

    // Touch: follow the finger. Touch events keep firing while the page
    // scrolls, where pointer events are cancelled as soon as a scroll starts.
    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch || frame.current) return;
      frame.current = requestAnimationFrame(() =>
        apply(touch.clientX, touch.clientY),
      );
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchend', onLeave);
    window.addEventListener('touchcancel', onLeave);

    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchend', onLeave);
      window.removeEventListener('touchcancel', onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn('portrait group/avatar shrink-0 select-none', className)}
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
          sizes="(min-width: 640px) 304px, 264px"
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
 * The one bold move is the portrait: a large cutout standing behind the name on
 * the first hairline, fading into it at the feet. On a phone it is centred
 * behind the words; from sm it stands at the right edge and fades toward the
 * text. That fade is the page's transparency, done with the paper itself.
 *
 * Nothing here waits on a reveal; the name and the line paint at once.
 */
export function Hero() {
  const rule = 'border-border/70 border-b';

  return (
    <section className="mx-auto w-full max-w-3xl px-4 pt-7 pb-10 sm:pt-11 sm:pb-12">
      {/* Who: the portrait stands large behind the name and line. On a phone
          it is centred and the words sit over it, softened a little so the
          face still shows through; from sm it moves to the right edge and
          fades out toward the text. */}
      <div
        className={cn(
          rule,
          'relative isolate min-h-[18.5rem] sm:min-h-[20rem]',
        )}
      >
        <Portrait className="absolute bottom-0 left-1/2 h-[17rem] w-[16.5rem] -translate-x-1/2 max-sm:opacity-55 sm:right-0 sm:left-auto sm:h-[20rem] sm:w-[19rem] sm:translate-x-0 sm:[mask-image:linear-gradient(to_right,transparent,#000_45%)] max-sm:dark:opacity-75" />
        <div className="relative flex min-h-[18.5rem] flex-col justify-end pb-6 max-sm:opacity-90 sm:min-h-[20rem] sm:pb-10">
          <p className="text-muted-foreground font-mono text-[11px] leading-5 tracking-[0.14em] uppercase">
            {heroConfig.title}
          </p>
          <h1 className="text-foreground mt-3 text-[2.25rem] leading-none font-bold tracking-[-0.03em] sm:text-[3.25rem]">
            {heroConfig.name}
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed font-medium tracking-tight text-balance sm:max-w-[24rem] sm:text-lg sm:leading-[1.6]">
            <span className="text-foreground">{heroConfig.line.lead}</span>{' '}
            <span className="text-muted-foreground">
              {heroConfig.line.rest}
            </span>
          </p>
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
