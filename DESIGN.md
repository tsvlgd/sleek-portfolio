# Design system: mehfooj.dev

Binding, not advisory. Every UI change is checked against this file, and a change
that contradicts it either updates this file in the same commit or does not ship.

## Concept: ink on paper

A portfolio for an AI engineer who reads terminals. The surface is a document:
warm white paper in light mode, warm black in dark mode, hairline rules, generous
negative space, and monospace only where the content is metadata.

The material is technical without costume. No green on black, no Matrix rain, no
fake `~/user@host` shell. The terminal shows up as typography and rhythm.

One hue is allowed. Everything else is ink, paper and alpha. The hue is a mark,
not a brand colour: a section numeral, a link hover, a focus ring. Nothing is
coloured to look busy.

## Non negotiables

1. **No animation library.** No framer motion, no GSAP. CSS transitions, one
   shared reveal observer, and nothing else.
2. **`backdrop-filter` is never used on a fixed overlay.** The sticky header is a
   flat tinted surface. A permanent blur forces a composited layer and a
   continuous readback for a look a tint gets for free.
3. **Only `transform`, `opacity` and `color` animate.** Nothing that affects
   layout.
4. **Every animation respects `prefers-reduced-motion`.**
5. **Scroll reveal is small and two way.** Rows ease in from below when
   scrolling down and from above when scrolling up, a 14px drift and nothing
   bigger. Leaving is never delayed; only entry staggers.
6. **No hover only information.** Anything revealed on hover is also visible on
   touch or reachable by keyboard.
7. **One content axis.** Every page, section, header and footer is `max-w-3xl`
   with `px-4`. No second width.

## Colour

Tokens live in `src/app/globals.css` under `@theme inline`. Same names in both
themes, no per theme component classes.

| Token                | Light                    | Dark                       | Usage                                           |
| -------------------- | ------------------------ | -------------------------- | ----------------------------------------------- |
| `--background`       | `oklch(0.99 0 0)`        | `oklch(0.135 0 0)`         | Page canvas, never pure white or black          |
| `--foreground`       | `oklch(0.16 0 0)`        | `oklch(0.97 0 0)`          | Ink                                             |
| `--muted-foreground` | `oklch(0.52 0 0)`        | `oklch(0.66 0 0)`          | Supporting copy                                 |
| `--border`           | `oklch(0.16 0 0 / 0.11)` | `oklch(1 0 0 / 0.11)`      | Hairlines, derived from ink alpha               |
| `--card`             | `oklch(1 0 0 / 0.62)`    | `oklch(1 0 0 / 0.045)`     | Bordered regions, not filled cards              |
| `--accent`           | `oklch(0.16 0 0)`        | `oklch(0.97 0 0)`          | Neutral hover surface for the component library |
| `--brand`            | `oklch(0.48 0.16 35)` 朱 | `oklch(0.78 0.12 70)` 琥珀 | The one hue: numerals, link hover, focus ring   |
| `--ring`             | brand at 55%             | brand at 55%               | Focus rings                                     |
| `--radius`           | `0.5rem`                 |                            | Tight, not pill round. Pills use `rounded-full` |

Rules:

- **Brand budget: two elements per viewport.** A section numeral plus one hover
  or one focus ring. If a view feels colourful, demote something to
  `muted-foreground`.
- **Green is status only.** A live or current dot. Never decorative.
- **`--accent` is a surface token, not the brand hue.** shadcn components use it
  for hover backgrounds; do not repoint it at `--brand`.
- Depth is a hairline and a translucent tint. No drop shadows on page surfaces.

## Typography

| Role                   | Family         | Size                                              |
| ---------------------- | -------------- | ------------------------------------------------- |
| Page title `h1`        | Inter          | `text-2xl`, `sm:text-3xl`, bold, `tracking-tight` |
| Section heading `h2`   | Inter          | `text-xl`, `sm:text-2xl`, semibold                |
| Card or row title `h3` | Inter          | `text-base`, semibold                             |
| Body                   | Inter          | `text-[15px]`, `leading-7`                        |
| Supporting copy        | Inter          | `text-sm`                                         |
| Metadata               | JetBrains Mono | `text-xs` or `text-[11px]`                        |
| Section label          | JetBrains Mono | `.micro-label`: 11px, uppercase, `0.14em`         |
| Japanese labels        | system stack   | never a webfont                                   |

- Half sizes (`text-[15px]`, `text-[13px]`, `text-[11px]`) are deliberate. Do not
  round them to the nearest Tailwind step; the document reads lighter at these
  sizes.
- `micro-label` is the only uppercase register. Form labels, buttons and nav use
  sentence case.
- Body copy never exceeds `max-w-xl`. A 56rem line of 15px text is unreadable.

## Layout and rhythm

- Content axis: `mx-auto w-full max-w-3xl px-4`.
- Page top: `pt-7 sm:pt-11`. This clears the 56px sticky header and matches the
  home hero, so every page starts at the same height.
- Section rhythm: `py-10 sm:py-14`. Sections are separated by space and one
  hairline, never by cards, gradients or heavy dividers.
- Page bottom: `pb-16 sm:pb-20`. Footer adds `pt-4 pb-14` and its own top rule.
- Section labels: numeral, a 16px hairline, then the label. Never a dash
  character.
- The GitHub contribution grid is the one element wider than a phone. Keep it in
  an `overflow-x-auto` wrapper so it never widens the document.

## Components

### Actions

Three styles, defined once in `src/components/common/ActionLink.tsx`:

- **Primary**: ink fill, paper text, `rounded-full`, one per view, `min-h-11`.
- **Secondary**: hairline border, transparent fill, brand on hover.
- **Text**: quiet inline link, underline on hover, brand on hover.

Do not invent a fourth. Bare `Code` and `Live` links on project rows are text
actions and share the metadata register.

### Status

One component, `src/components/common/StatusLabel.tsx`. Live and current use a
green dot. Active uses the brand dot. Building pulses. Wip is hollow. The label
carries the meaning; the dot reinforces it. Never render a raw lowercase status
value.

### Section label

```tsx
<SectionLabel index="02" label="Experience" jp="経歴" />
```

Renders the numeral in brand, a hairline rule, the label in mono uppercase, and
an optional Japanese word in the system stack. Used nowhere else.

### Rows, not cards

Work and project entries are hairline separated rows. A row may have a hover
spotlight and a collapsed stack on a fine pointer, but the stack must be visible
on touch and when focused. The title is the case study link; an arrow that only
appears on hover is not a discovery mechanism.

### Stack

One wrapped row of mono chips, each with its tool icon at a fixed 16px set by
the chip, not by the icon file. Single colour marks use `currentColor` so they
follow the theme. A chip lifts 2px on hover; nothing is revealed by it.

### Header

`sticky top-0`, `h-14`, flat 97% background, no blur, no scroll listener. The
active route gets `text-foreground` and a 1px brand underline. Search, theme and
menu controls are circular and at least 40px, 44px on touch.

### Footer

Two columns, Navigate and Connect, opened with the same mono label as a section.
Framed by two hairlines. Not a floating card.

### Resume viewer

`pdfjs-dist` is dynamically imported and rasterised to canvas. It opens fit to
the frame width, not at a fixed percentage, and offers zoom, page controls and a
download. The PDF is generated from `src/data/resume/main.tex` by CI; the page
never holds a second copy.

## Motion

| Interaction    | Technique                                                 | Cost |
| -------------- | --------------------------------------------------------- | ---- |
| Section reveal | IntersectionObserver per row, 14px transition both ways   | CSS  |
| Stagger        | `--i`, `transition-delay: calc(var(--i) * 60ms)` on entry | CSS  |
| Nav label      | 180ms translate and opacity inside an overflow mask       | CSS  |
| Row expand     | `grid-rows-[0fr]` to `[1fr]`, 300ms                       | CSS  |
| Caret          | opacity blink                                             | CSS  |

Native scrolling only. No Lenis, no virtual scroll, no rAF loop competing with
the page. Anchor jumps use `scroll-behavior: smooth`.

## Accessibility

- Visible focus ring everywhere: 2px `--ring`, 2px offset. Never
  `outline: none` without a replacement ring.
- Body text at least 7:1 against the page. `muted-foreground` at least 4.5:1.
- Every hover affordance has a focus twin.
- Touch targets at least 44px on mobile.
- One `h1` per page, sections use `h2`, rows use `h3`.
- Skip to content link. Palette and menus close on Escape.
- Marquee duplicates, if ever reintroduced, are `aria-hidden`.

## Content rules

- **The resume is the source of truth.** Roles, titles, dates, companies,
  locations and project names come from `src/data/resume/main.tex`. If the site
  and the resume disagree, the site is wrong.
- `src/config/*.tsx` owns all editable content. Case study prose lives in
  `src/data/projects/<slug>.mdx`.
- A project needs `details: true` and an MDX file to get a case study route.
  Case study prev/next follows the order of the `projects` array.
- **`live` means deployed and usable.** A public repository without a deployment
  is `active`. Never label a repository as live.
- Only publicly verifiable work, or work in progress with no link. Never present
  a fork as original.
- No invented metrics, screenshots or testimonials.
- **No em dashes and no hyphenated compounds in prose.** Write "full stack", not
  "full-stack"; "end to end", not "end-to-end". Hyphens are allowed in code
  identifiers, URLs and slugs.
- Taglines and descriptions describe the product, not the machinery. No XML
  parsing, React loops or framework names in a tagline. A case study may explain
  the system, but lead with what it does for a person.
- Status labels must be true this month. Update them or remove them.

## Verification

Before calling UI work done:

```bash
npx tsc --noEmit
npx eslint src
bun run build
bun run knip
```

Then check the browser at 1440 and 390, in both themes, for horizontal overflow
(`scrollWidth === clientWidth`), visible focus states, and any content that only
appears on hover. The dev server and `bun run build` share `.next`; stop one
before running the other.
