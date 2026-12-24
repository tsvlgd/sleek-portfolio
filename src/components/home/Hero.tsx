'use client';

import { heroConfig, socialLinks } from '@/config/Hero';
import { cn } from '@/lib/utils';
import { ArrowUpRight, Check, Mail } from 'lucide-react';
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

/** Profiles as icons, minus email, which has its own copy control. */
const profiles = socialLinks.filter((link) => link.href.startsWith('http'));

/** One size for every contact icon, so the gaps between them are equal. */
const contactIcon =
  'text-muted-foreground hover:text-foreground inline-flex min-h-11 min-w-8 items-center justify-center transition-colors sm:min-w-11 [&>svg]:size-4 sm:[&>svg]:size-[18px]';

/** Copies the address; the icon turns into a tick for two seconds. */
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
      className={contactIcon}
      title={`Copy ${heroConfig.email}`}
      aria-label={`Copy email address ${heroConfig.email}`}
    >
      {copied ? (
        <Check className="text-foreground" aria-hidden="true" />
      ) : (
        <Mail aria-hidden="true" />
      )}
    </button>
  );
}

function Status({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        'text-foreground flex items-center gap-2 text-sm leading-5',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rounded-full bg-emerald-500"
      />
      {heroConfig.availability}
    </p>
  );
}

function SeeTheWork({ className }: { className?: string }) {
  return (
    <ActionLink
      href="/projects"
      className={cn('shrink-0 whitespace-nowrap', className)}
      icon={<ArrowUpRight className="size-3.5" aria-hidden="true" />}
    >
      See the work
    </ActionLink>
  );
}

function ContactIcons({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center', className)}>
      <CopyEmail />
      {profiles.map((link) => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={contactIcon}
          aria-label={link.name === 'Twitter' ? 'X' : link.name}
        >
          {link.icon}
        </a>
      ))}
    </div>
  );
}

/**
 * The hero has two layouts, one per device (owner, 2026-12-24).
 *
 * Phones: the title at the top right, the photo at the left standing on a
 * hairline with the words beside it and the dot grid behind them, then the
 * status and the actions as one centred block.
 *
 * From sm: words in one column, the photo in the other, with one fixed gap
 * between them so no line can run up against the photo. The rows are name,
 * line, status and actions; the photo spans the first three, and the email and
 * profiles sit under the shirt on the button's line.
 *
 * The photo, name and line are one set of elements placed twice; `sm:contents`
 * lets the name and the line join the desktop grid. Only the status and the
 * actions are rendered per layout, because they sit in different places.
 *
 * Nothing here waits on a reveal; the name and the line paint at once.
 */
export function Hero() {
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const { line } = heroConfig;

  return (
    <section className="relative mx-auto w-full max-w-3xl px-4 pt-7 pb-4 sm:pt-14 sm:pb-12">
      <p className="text-muted-foreground font-accent absolute top-1.5 right-4 text-[15px] leading-5 sm:hidden">
        {heroConfig.title}
      </p>
      <div className="border-border relative isolate grid border-b sm:grid-cols-[minmax(0,1fr)_14.5rem] sm:grid-rows-[auto_auto_1fr_auto] sm:gap-x-11 sm:border-b-0">
        {/* Phones: the dot grid that spreads from the shoulders behind the
            words and fades out at this block's hairline. */}
        <canvas
          ref={fieldRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 size-full sm:hidden"
        />
        <Portrait
          fieldRef={fieldRef}
          textRef={textRef}
          className="col-start-1 row-start-1 aspect-[1167/1190] w-[min(9rem,36%)] self-end sm:col-start-2 sm:row-span-3 sm:w-full"
        />
        {/* On phones the words are a size container: the name shrinks only
            when it would not fit one line, and the line is sized to the column
            so it always fits in three. */}
        <div
          ref={textRef}
          className="relative col-start-1 row-start-1 self-end pb-3 max-sm:@container max-sm:ml-[calc(min(9rem,36%)_+_1rem)] sm:contents"
        >
          {/* From sm the negative line height puts the capitals level with
              the hair. */}
          <h1 className="text-foreground pt-5 text-[min(2.25rem,15cqw)] leading-none font-bold tracking-[-0.05em] sm:col-start-1 sm:row-start-1 sm:pt-0 sm:text-[4.4375rem] sm:leading-[0.82] sm:whitespace-nowrap">
            {heroConfig.name}
          </h1>
          <p className="mt-3 text-[clamp(12px,5.95cqw,15px)] leading-relaxed font-medium tracking-tight sm:col-start-1 sm:row-start-2 sm:mt-8 sm:text-2xl sm:leading-[1.45] sm:text-pretty">
            <span className="font-accent text-ember text-[1.24em] leading-none">
              {line.accent}
            </span>{' '}
            <span className="sm:hidden">
              <span className="text-foreground">{line.phone.lead}</span>{' '}
              <span className="text-muted-foreground">{line.phone.rest}</span>
            </span>
            <span className="max-sm:hidden">
              <span className="text-foreground">{line.lead}</span>{' '}
              <span className="text-muted-foreground">{line.rest}</span>
            </span>
          </p>
        </div>

        <Status className="col-start-1 row-start-3 mt-6 mb-5 self-end max-sm:hidden" />
        <div className="col-start-1 row-start-4 flex items-center max-sm:hidden">
          <SeeTheWork />
        </div>
        <ContactIcons className="col-start-2 row-start-4 justify-center max-sm:hidden" />
      </div>

      {/* Phones: one block as wide as its content and centred, the status
          between the hero's hairline and one of its own, 18px from each. */}
      <div className="mx-auto w-fit pt-[18px] sm:hidden">
        <Status className="border-border justify-center border-b pb-[18px]" />
        <div className="mt-4 flex items-center justify-between gap-x-5">
          <SeeTheWork className="px-3.5" />
          <ContactIcons />
        </div>
      </div>
    </section>
  );
}
