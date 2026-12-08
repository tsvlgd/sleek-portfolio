'use client';

import { heroConfig, socialLinks } from '@/config/Hero';
import { cn } from '@/lib/utils';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { ActionLink } from '../common/ActionLink';
import { useHalftone } from './useHalftone';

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
 *  - it is built in layers in real 3D space: a soft shadow of the silhouette
 *    set back behind it, and a light that follows the pointer across the face,
 *    so the depth and the shading both move with the turn
 *
 * On touch screens there is no hover, so the face follows the finger while it
 * is on the screen (including while scrolling) and settles back on release.
 *
 * Driven from ONE rAF. Writing a style per pointermove event would schedule work
 * faster than the display can paint.
 */
function Portrait({
  className,
  fieldRef,
  textRef,
}: {
  className?: string;
  /** The dot grid behind the hero's words, drawn with the portrait's dots. */
  fieldRef: React.RefObject<HTMLCanvasElement | null>;
  /** The name and line; on phones the dot grid starts at their top edge. */
  textRef: React.RefObject<HTMLDivElement | null>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  useHalftone(ref, dotsRef, fieldRef, textRef);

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
      // Where the light falls on the face: it comes from the pointer, so the
      // lit side and the shadow side swap as the head turns.
      node.style.setProperty('--sx', `${50 + ex * 38}%`);
      node.style.setProperty('--sy', `${26 + ey * 26}%`);
    };

    const reset = () => {
      frame.current = 0;
      node.style.setProperty('--rx', '0deg');
      node.style.setProperty('--ry', '0deg');
      node.style.setProperty('--lx', '0px');
      node.style.setProperty('--ly', '0px');
      node.style.setProperty('--sx', '42%');
      node.style.setProperty('--sy', '22%');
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
          '--sx': '42%',
          '--sy': '22%',
        } as React.CSSProperties
      }
    >
      <div className="portrait-inner relative size-full">
        {/* Depth: a soft copy of the silhouette set back in 3D space. When the
            head turns it slides the other way, so the figure reads as lifted
            off the page rather than printed on it. */}
        <span aria-hidden="true" className="portrait-shadow">
          <span />
        </span>
        <div className="portrait-face absolute inset-0">
          <Image
            src={heroConfig.avatar}
            alt={heroConfig.name}
            fill
            priority
            quality={90}
            sizes="(min-width: 640px) 280px, 144px"
            // Stands on the hairline below it and fades into it: see
            // `.portrait-cutout` in globals.css.
            className="portrait-cutout object-contain object-bottom"
          />
          {/* Light that follows the pointer across the face, so the shading
              moves with the turn. Clipped to the silhouette. */}
          <span aria-hidden="true" className="portrait-sheen" />
          {/* Dark mode only: a silver glint that travels along the cutout's
              outline. The outer span carries the glow, the inner one the mask,
              because a filter is applied before a mask on the same element. */}
          <span aria-hidden="true" className="portrait-glint">
            <span />
          </span>
        </div>
        {/* Below the photo's cut the portrait continues in dots; outside the
            face layer so the cut's mask does not hide them, inside the 3D
            layer so they turn with the head. See useHalftone.ts. */}
        <canvas ref={dotsRef} aria-hidden="true" className="portrait-dots" />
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
      className="group/mail text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1.5 text-sm transition-colors max-sm:min-w-8 max-sm:justify-center sm:min-h-0"
      aria-label={`Copy email address ${heroConfig.email}`}
    >
      {/* On a phone the address does not fit the one row Reach keeps, so it
          is an envelope there; the button still copies the address. */}
      <span className="font-mono max-sm:sr-only">{heroConfig.email}</span>
      {/* Always visible rather than hover only: touch has no hover, so a
          hover-revealed affordance would be invisible to half the visitors. */}
      {copied ? (
        <Check className="text-foreground size-3.5 max-sm:size-4" />
      ) : (
        <>
          <Mail className="size-4 sm:hidden" aria-hidden="true" />
          <Copy className="size-3.5 opacity-50 transition-opacity group-hover/mail:opacity-100 max-sm:hidden" />
        </>
      )}
    </button>
  );
}

/**
 * Availability, then the one primary action and the quiet ways in. Rendered
 * twice by the hero, once per layout, because the two places differ in more
 * than position: on desktop it continues the text column; on a phone it runs
 * full width under the hero, the button at the left and the email and
 * profiles as icons pushed to the right edge (names kept for screen readers),
 * so the row spans the column instead of stopping halfway (owner).
 */
function Reach({ className }: { className?: string }) {
  return (
    <div className={className}>
      <p className="text-foreground border-border flex items-center gap-2 text-sm leading-5 max-sm:justify-center max-sm:border-b max-sm:pb-[18px]">
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-emerald-500"
        />
        {heroConfig.availability}
      </p>
      <div className="mt-4 flex items-center justify-between gap-x-5 sm:justify-start">
        <ActionLink
          href="/projects"
          className="shrink-0 whitespace-nowrap max-sm:px-3.5"
          icon={<ArrowUpRight className="size-3.5" aria-hidden="true" />}
        >
          See the work
        </ActionLink>
        <span className="flex items-center gap-5 max-sm:gap-0">
          <CopyEmail />
          <span className="flex items-center gap-4 max-sm:gap-0">
            {profiles.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1.5 text-sm transition-colors max-sm:min-w-8 max-sm:justify-center sm:min-h-0 [&>svg]:size-3.5 max-sm:[&>svg]:size-4"
              >
                {link.icon}
                {/* The X logo already reads as the name; a visible "X" beside
                    it read as the link twice. */}
                {link.name === 'Twitter' ? (
                  <span className="sr-only">X</span>
                ) : (
                  <span className="max-sm:sr-only">{link.name}</span>
                )}
              </a>
            ))}
          </span>
        </span>
      </div>
    </div>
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
  // Full hairline strength, the same as the section dividers: at 70% the
  // lines around the phone status line disappeared on a phone (owner).
  const rule = 'border-border border-b';
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  return (
    <section className="relative mx-auto w-full max-w-3xl px-4 pt-7 pb-4 sm:pt-16 sm:pb-12">
      {/* The title sits at the top right, just under the header line, in the
          section's top padding, so it labels the whole hero without adding
          height or crowding the name. Set in the accent italic like the
          section names (owner). */}
      <p className="text-muted-foreground font-accent absolute top-1.5 right-4 text-[15px] leading-5 sm:top-5">
        {heroConfig.title}
      </p>
      {/* Who. Photo and words share one grid cell at every width; the row
          takes its height from the photo, which stands on the hairline.
          On a phone the photo is at the left at min(9rem, 36%) and the words
          take the rest after a 1rem gap, sitting on the photo's base; the
          text box is a size container so the name shrinks only when it would
          not fit one line, and the line is sized to the column (width over
          16.8, so about 5.95cqw, capped at 15px) so it always fits in three
          lines. From sm the photo (17.5rem) stands at the right edge fading
          toward the text, and the name starts level with the top of the head
          (the negative margin moves the cap height, not the line box, to the
          hair), the line 1.25rem under it in two lines; the dot grid fills
          the space below (owner pick A). The box keeps the cutout's aspect
          ratio, so there is no empty band above the head. The left fade is a
          mask, and a mask clips at the box by default; `no-clip` and the
          repeat let the hair lean past the top, and the mask runs 6rem past
          the right edge so the shadow is not cut off in a straight line
          there. */}
      {/* On desktop the hero has no hairline of its own: the actions moved
          up beside the photo, and a second line above the section divider
          left an empty band (owner). Phones keep it between hero and actions. */}
      <div className={cn(rule, 'relative isolate grid sm:border-b-0')}>
        {/* The dot grid that spreads from the portrait's shoulders behind the
            words and fades out at this block's hairline. */}
        <canvas
          ref={fieldRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 size-full"
        />
        <Portrait
          fieldRef={fieldRef}
          textRef={textRef}
          className="col-start-1 row-start-1 aspect-[1167/1190] w-[min(9rem,36%)] self-end justify-self-start sm:w-[17.5rem] sm:justify-self-end sm:[mask-image:linear-gradient(to_right,transparent,#000_8.75rem)] sm:[mask-size:calc(100%_+_6rem)_100%] sm:[mask-clip:no-clip] sm:[mask-repeat:repeat-y]"
        />
        <div
          ref={textRef}
          className="relative col-start-1 row-start-1 self-end pb-3 max-sm:@container max-sm:ml-[calc(min(9rem,36%)_+_1rem)] sm:-mt-2.5 sm:self-start sm:pb-0"
        >
          <h1 className="text-foreground pt-5 text-[min(2.25rem,15cqw)] leading-none font-bold tracking-[-0.05em] sm:text-[4.5rem]">
            {heroConfig.name}
          </h1>
          <p className="mt-3 text-[clamp(12px,5.95cqw,15px)] leading-relaxed font-medium tracking-tight sm:mt-5 sm:max-w-[33.75rem] sm:text-[22px] sm:leading-[1.5]">
            <span className="font-accent text-ember text-[1.24em] leading-none">
              {heroConfig.line.accent}
            </span>{' '}
            <span className="text-foreground">{heroConfig.line.lead}</span>{' '}
            <span className="text-muted-foreground">
              {heroConfig.line.rest}
            </span>
          </p>
          {/* Desktop: status and actions continue the text column, in the
              space beside the photo's shoulders (owner pick A). */}
          <Reach className="mt-8 max-sm:hidden" />
        </div>
      </div>

      {/* Phones: status and actions sit under the hero as one block as wide
          as its content and centred (w-fit, mx-auto; owner's DevTools edit),
          the status between the hero's hairline and one of its own, 18px
          from each. The icons are 32px targets with no gap, so they read as
          one group. */}
      <Reach className="mx-auto w-fit pt-[18px] sm:hidden" />
    </section>
  );
}
