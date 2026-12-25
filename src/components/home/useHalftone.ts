'use client';

import { type RefObject, useEffect } from 'react';

/**
 * The halftone portrait: the lower part of the photo drawn in dots, and a fine
 * dot grid that spreads from it behind the name and line.
 *
 * The photo itself is cut by the CSS variable `--cut` (globals.css), which
 * sweeps down once on load. This hook reads that live value and draws the dots
 * below it, so the photo appears to resolve out of the dots as the cut passes.
 *
 * The dot map is a 72 column greyscale PNG made from the cutout: each opaque
 * pixel is one dot, its brightness sets the size. It is about 3 KB, so the
 * full resolution photo is never read back.
 *
 * Two canvases:
 *  - `dots` sits inside the portrait's 3D layer, so it turns with the face
 *  - `field` sits behind the hero's text on phones, from the words down to the
 *    hairline under them; its slow wave is the only ongoing motion. From sm it
 *    is hidden, and nothing is drawn once the sweep has finished
 *
 * Cost: one rAF loop, only while the hero is on screen and the tab is visible;
 * the field is redrawn at about 30fps. The portrait dots are redrawn only when
 * the cut or the theme changes. With reduced motion the final state is drawn once and nothing runs.
 */

const DOT_MAP = '/assets/me2-portrait-dots.png';
/** Mirrors the end value of `portrait-scan` in globals.css. */
const FINAL_CUT = 0.62;
/** Height of the soft band where the photo hands over to the dots. */
const BAND = 0.08;
/** Spacing of the background grid, in CSS px. */
const GRID = 11;

type Dot = { x: number; y: number; l: number };

const clamp = (n: number) => Math.max(0, Math.min(1, n));

function loadDots(src: string): Promise<Dot[]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (!ctx) return reject(new Error('2d canvas unavailable'));
      ctx.drawImage(img, 0, 0);
      const { data } = ctx.getImageData(0, 0, c.width, c.height);
      const dots: Dot[] = [];
      for (let y = 0; y < c.height; y++) {
        for (let x = 0; x < c.width; x++) {
          const i = (y * c.width + x) * 4;
          if (data[i + 3] < 128) continue;
          dots.push({
            x: (x + 0.5) / c.width,
            y: (y + 0.5) / c.height,
            l: data[i] / 255,
          });
        }
      }
      resolve(dots);
    };
    img.onerror = () => reject(new Error(`could not load ${src}`));
    img.src = src;
  });
}

/** Sizes the backing store to the element and returns a ready context. */
function prepare(canvas: HTMLCanvasElement) {
  const w = canvas.offsetWidth;
  const h = canvas.offsetHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const bw = Math.round(w * dpr);
  const bh = Math.round(h * dpr);
  // Assigning width clears the canvas even when unchanged; only do it on resize.
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  const ctx = canvas.getContext('2d');
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx?.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

export function useHalftone(
  portraitRef: RefObject<HTMLDivElement | null>,
  dotsRef: RefObject<HTMLCanvasElement | null>,
  fieldRef: RefObject<HTMLCanvasElement | null>,
  textRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const portrait = portraitRef.current;
    const dotsCanvas = dotsRef.current;
    const field = fieldRef.current;
    if (!portrait || !dotsCanvas || !field) return;

    const text = textRef.current;
    const root = document.documentElement;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let dots: Dot[] = [];
    let raf = 0;
    let visible = true;
    let lastField = 0;
    let lastCut = -1;
    let lastTheme = '';
    const start = performance.now();

    const readCut = () => {
      const v = parseFloat(
        getComputedStyle(portrait).getPropertyValue('--cut'),
      );
      return Number.isFinite(v) ? v / 100 : FINAL_CUT;
    };

    const colours = () => {
      const cs = getComputedStyle(root);
      return {
        fg: cs.getPropertyValue('--foreground').trim() || '#888',
        brand: cs.getPropertyValue('--brand').trim() || '#888',
        dark: root.classList.contains('dark'),
      };
    };

    const drawDots = (cut: number) => {
      const { ctx, w, h } = prepare(dotsCanvas);
      if (!ctx || !dots.length) return;
      const { fg, brand, dark } = colours();
      const scanning = cut < FINAL_CUT - 0.002;
      const step = w / 72;
      ctx.fillStyle = fg;
      for (const d of dots) {
        if (d.y < cut - BAND) continue;
        // Fade in across the hand over band, and out toward the feet the same
        // way the photo fades into the hairline.
        let a = clamp((d.y - (cut - BAND)) / BAND);
        if (d.y > 0.64) a *= clamp(1 - (d.y - 0.64) * 2.7);
        // The shoulders run to the box's sides; without this they end in a
        // straight vertical line there.
        a *= clamp(d.x / 0.16) * clamp((1 - d.x) / 0.16);
        if (a <= 0) continue;
        // Light dots on dark, dark dots on light: size follows what the eye
        // reads as ink in each theme. On light the dark shirt would otherwise
        // fill in as a solid block, so ink is capped lower there.
        const tone = Math.pow(dark ? d.l : (1 - d.l) * 0.78, 1.15);
        const swell = scanning
          ? 1 + 0.4 * clamp(1 - Math.abs(d.y - cut) * 12)
          : 1;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(
          d.x * w,
          d.y * h,
          step * (0.1 + 0.36 * tone) * swell,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      if (scanning && cut > 0.01) {
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = brand;
        ctx.fillRect(0, cut * h - 0.5, w, 1);
      }
      ctx.globalAlpha = 1;
    };

    const drawField = (seconds: number, strength: number) => {
      const { ctx, w, h } = prepare(field);
      if (!ctx || strength <= 0) return;
      // The field starts at the words or the shoulders, whichever is higher,
      // and fades out by the hairline at the bottom of the hero block.
      const shoulders = portrait.offsetTop + portrait.offsetHeight * FINAL_CUT;
      const y0 = text ? Math.min(shoulders, text.offsetTop) : shoulders;
      const span = h - y0;
      if (span <= 0) return;
      ctx.fillStyle = colours().fg;
      const x0 = (w % GRID) / 2 + GRID / 2;
      // The grid grows in over its first rows and its outer columns, so its
      // top and sides fade the way its foot does instead of ending in a line.
      const ramp = GRID * 3;
      for (let y = y0; y < h; y += GRID) {
        const fall = (y - y0) / span;
        const top = clamp((y - y0 + GRID / 2) / ramp);
        for (let x = x0; x < w; x += GRID) {
          const edge = top * clamp(x / ramp) * clamp((w - x) / ramp);
          const wave =
            0.5 + 0.5 * Math.sin(x * 0.018 + y * 0.03 - seconds * 0.75);
          const r = edge * (1 - fall) * (0.45 + 0.75 * wave);
          if (r < 0.15) continue;
          ctx.globalAlpha = strength * edge * (0.16 + 0.22 * wave) * (1 - fall);
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      raf = 0;
      const cut = readCut();
      const theme = root.className;
      if (cut !== lastCut || theme !== lastTheme) {
        drawDots(cut);
        lastCut = cut;
        lastTheme = theme;
      }
      const moving = !still.matches;
      // Hidden from sm, where only the sweep needs the loop.
      const hasField = field.offsetWidth > 0;
      if (hasField && (!moving || now - lastField > 33)) {
        lastField = now;
        drawField(
          moving ? (now - start) / 1000 : 0,
          clamp((cut - 0.45) / (FINAL_CUT - 0.45)),
        );
      }
      const sweeping = cut < FINAL_CUT - 0.002;
      if (moving && visible && !document.hidden && (hasField || sweeping))
        raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf && dots.length) raf = requestAnimationFrame(frame);
    };
    const redraw = () => {
      lastCut = -1;
      kick();
    };

    let alive = true;
    loadDots(DOT_MAP)
      .then((d) => {
        if (!alive) return;
        dots = d;
        kick();
      })
      .catch(() => {
        // No dots: the photo still shows down to the cut. Nothing else breaks.
      });

    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      portrait.toggleAttribute('data-offscreen', !visible);
      if (visible) kick();
    });
    io.observe(portrait);
    const ro = new ResizeObserver(redraw);
    ro.observe(portrait);
    ro.observe(field);
    const mo = new MutationObserver(redraw);
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', kick);
    still.addEventListener('change', redraw);

    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', kick);
      still.removeEventListener('change', redraw);
    };
  }, [portraitRef, dotsRef, fieldRef, textRef]);
}
