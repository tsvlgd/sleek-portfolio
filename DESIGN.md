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

1. **Two motion libraries, loaded late.** Lenis (smooth scroll) and GSAP with
   ScrollTrigger (reveals), owner approved on 2026-12-05. Both are imported
   dynamically when the browser is idle after first paint, from
   `SmoothScroll.tsx` only. No framer motion, no other scroll library. GSAP's
   ticker drives `lenis.raf`; never start Lenis without a frame loop (that is
   what once left the page unscrollable).
2. **One frosted surface: the navigation.** The sticky header, and the dock
   that replaces it (see Header). It is the page background at 72%
   with `backdrop-filter: saturate(1.4) blur(14px)`, falling back to a 97% tint
   where the filter is unsupported. The small round buttons may use a light
   blur. Panels, rows and sections are never frosted, and nothing gets a
   coloured tint.
3. **Only `transform`, `opacity` and `color` animate.** Nothing that affects
   layout.
4. **Every animation respects `prefers-reduced-motion`.** Under reduce, Lenis
   and GSAP are never loaded and the page scrolls natively.
5. **Scroll reveal is small, one way, and never hides the first screen.**
   Elements marked `data-reveal` (`AnimateInView`) that start below the fold
   rise 16px and fade in once, 0.7s `power3.out`, 60ms stagger. Anything on
   screen at load, including the hero, is never hidden. There is no CSS hidden
   state, so without JS everything is visible.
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

| Role                   | Family         | Size                                                                                                                                                     |
| ---------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page title `h1`        | Inter          | `text-2xl`, `sm:text-3xl`, bold, `tracking-tight`                                                                                                        |
| Section heading `h2`   | Inter          | `text-xl`, `sm:text-2xl`, semibold                                                                                                                       |
| Card or row title `h3` | Inter          | `text-base`, semibold                                                                                                                                    |
| Body                   | Inter          | `text-[15px]`, `leading-7`                                                                                                                               |
| Supporting copy        | Inter          | `text-sm`                                                                                                                                                |
| Metadata               | JetBrains Mono | `text-xs` or `text-[11px]`                                                                                                                               |
| Section label          | JetBrains Mono | `.micro-label`: 11px, uppercase, `0.14em`; the section name itself is Instrument Serif Italic 15px, normal case, same grey (owner), as is the hero title |
| Japanese labels        | system stack   | never a webfont                                                                                                                                          |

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
- Section rhythm: `Section` owns it, `py-10 sm:py-12`, and the hero ends with
  the same `pb-10 sm:pb-12`. Between sections sits one `Divider`: a hairline
  inset to the text column, nothing wider than the text and no band of its own.
  No section sets its own vertical padding.
- **The index gutter** (`gutterGrid` in `Section.tsx`): `5rem` on phones, `7rem`
  from `sm`, with a `1rem` / `2rem` gap. The hero portrait, the About quote's
  hanging indent and every Experience date use it, so the name, the quote and
  the company names share one second edge. On phones the dates move above the
  company instead of sitting in the gutter.
- Page bottom: `pb-16 sm:pb-20`. Footer adds `pt-4 pb-10` and its own top rule.
- Section labels: numeral, a 16px hairline, then the label. Never a dash
  character.
- The GitHub contribution grid is the one element wider than a phone. Keep it in
  an `overflow-x-auto` wrapper so it never widens the document. Squares are
  CSS variables: 10px with 3px gaps from `sm`, 7px with 2px on phones, so the
  phone swipe is short (about 50 to 130px) but still there (owner).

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

### Hero

The hero is the first entry of the index: three ledger rows on the gutter
grid, separated by hairlines. The gutter carries mono uppercase labels in the
same register as the Experience dates (Status, Reach).

- **Who**: the name (`h1`, `2.25rem`, `3.25rem` from `sm`, bold, `-0.03em`)
  and the statement as one sentence (`heroConfig.line`, first clause in ink,
  rest muted), with the opening phrase (`heroConfig.line.accent`, "Full stack
  AI engineer") in a thin orange italic: Instrument Serif Italic at 1.24em in
  `--ember`, the one place either is used. No text effects on it (owner
  rejected a write on reveal). Photo and words share one grid cell at every
  width. On phones the words sit on the photo's base, `0.75rem` above the
  hairline. From `sm` the name (4.5rem) starts level with the top of the head
  and the line (22px, two lines, max 33.75rem) follows `1.25rem` below; the
  dot grid fills the space beneath (owner pick A of two desktop GIFs). The title (`heroConfig.title`) sits at the top right of the hero,
  just under the header line, in the section's top padding.
  On a phone the portrait is at the left at `min(9rem, 36%)` and the name and
  line take the rest after a `1rem` gap (owner wanted a clear gap, no
  overlap). The
  text box is a size container: the name is `min(2.25rem, 15cqw)` so it only
  shrinks when one line would not fit, and the line is
  `clamp(12px, 5.95cqw, 15px)` so it always runs to three lines (measured at
  360, 390 and 430); change the factor if the copy changes length. The dot
  grid starts at the top of the words on phones. From `sm` the photo is 17.5rem and the head meets the
  top of the row (the box keeps the cutout's `1167 / 1190` aspect
  ratio); the photo stands at the right edge and fades out toward the text (an
  8.75rem ramp in a mask with `no-clip` that runs 6rem past the box's right
  edge, so the hair and the shadow lean past the box as the head turns
  instead of being cut off in a straight line). It fades into the hairline at the feet (`.portrait-cutout`). In dark
  mode a faint ink rim and the glint follow the cutout's edge. No ring, no
  frame.
- **Portrait depth**: three layers in real 3D space (`preserve-3d` on
  `.portrait-inner`). A soft copy of the silhouette is set back behind the
  photo (`.portrait-shadow`: a shadow on paper, a faint backlight in dark
  mode), and a light follows the pointer across the face (`.portrait-sheen`,
  soft light blend, lit near the pointer and shaded on the far side). Both are
  clipped by `me2-cutout-mask.png`, a 15 KB alpha mask; never use the photo
  itself as a CSS mask, because CSS images skip the image optimiser.
- **Halftone portrait** (owner pick E from the dot portrait mockups, phones
  and desktop): the photo ends at `--cut` (62% of its height) and below it the
  portrait continues in dots drawn from `me2-dots.png` (a 72 column greyscale
  map of the cutout, 3 KB), inside the 3D layer so they turn with the head.
  The dots spread into a fine grid behind the words that fades out at the
  hero's hairline, with a slow wave. On load the cut sweeps down once in CSS
  (`portrait-scan`, 1.6s) behind a 1px brand line, so the photo resolves out
  of the dots. `useHalftone.ts` draws both canvases at about 30fps only while
  the hero is on screen; under reduced motion it draws the final state once.
  Dot size follows ink per theme (bright on dark, dark on light, capped on
  light so the shirt does not fill in), and the dots fade toward the box's
  sides and feet so nothing ends in a straight line; the grid behind the words
  likewise grows in over its first rows and outer columns.
- **Portrait motion**: the portrait turns toward the pointer anywhere on the
  page, and toward a finger on touch screens (`--rx`, `--ry`, `--lx`, `--ly`,
  pivoted near the head so it reads as a neck turning; `--sx`, `--sy` move the
  light). It settles back when the pointer leaves or the touch ends. Off under
  reduced motion.
- **Page scale**: the whole site renders at 90% at every width (`zoom: 0.9`
  on `html`), the same as the browser's 90% zoom; breakpoints still follow the
  real screen width. The body clips on the x axis so the portrait shadow
  cannot widen the page. The experience timeline's text is raised 1 to 2px to
  stay readable after the scale.
- **Portrait source**: `me2-cutout.png` is cut from `me2.png` at full
  resolution (1167 by 1190), served through `next/image` at quality 90, so it
  stays sharp on 3x screens and under browser zoom. Regenerate the mask and the
  glint ring (`me2-cutout-edge.png`) from its alpha whenever it changes.
- **Status and Reach** (owner pick A of three): no labels and no ledger rows.
  The green dot with `heroConfig.availability`, then the one primary action,
  the email with its copy control and the profiles. On desktop they continue
  the hero's text column under the line, beside the photo's shoulders, and the
  hero has no hairline of its own (a second line above the section divider
  made an empty band). On phones they sit full width under the hero's
  hairline: the button at the left, the email and profiles as 36px icons
  pushed to the right edge, names kept for screen readers. On phones status and actions are one block as wide as its
  content and centred (`w-fit`, `mx-auto`), the status between the hero's
  hairline and one of its own, 18px from each, the icons 32px targets with no
  gap. One `Reach`
  component in `Hero.tsx`, rendered once per layout.

`heroConfig.statement` keeps the LinkedIn wording because llms.txt quotes it;
the hero reads `heroConfig.line`, which uses the same words.

### About

The About sentence is a pull quote in the text column. Its words light up as it
nears the middle of the screen from either direction (`ScrollLitText`), so it
also plays when a visitor scrolls back up to it. It starts fully lit, so the
server render, no JS and reduced motion all read it normally.

### Experience

A timeline, one component, `ExperienceTimeline`, on the home page (index,
`h3`) and on `/work-experience` (detailed, `h2`). Dates in the gutter in mono
12px; one rail down the gutter's right edge with a node per role, the current
role's node green and pulsing (static under reduced motion). The role first
(the heading) with the Current status beside it, then the company name with its
mark inline at text size (16 to 18px), then the place in mono. Every line, the
highlights and the tools share one left edge; the highlight dash hangs 12px
into the gap, clear of the rail. On the work page each role adds `highlights`
(one line per point, `text-[15px]`) and its tools with their icons. The full `description` bullets
stay in the config for the resume and llms-full.txt. Pointing at one role fades
the others to 35%; the fade sits on an inner wrapper because the scroll reveal
leaves an inline opacity on the `li`. No boxes and no chips.

Company logos are **marks, not pictures**: transparent alpha masks in
`public/companies/mark/`, painted with `currentColor` at text size beside the company name
and 65% ink by `CompanyMark`. All four read as one greyscale set in both themes, whatever
background the original file had. A new company needs its mask generated from
the original logo the same way.

On the home page the label, heading and dates start on the page's left
edge. From `sm` the timeline and its link take at most 60% of the column
(owner: the section must not span the full width), and the rail sits midway
between the dates and the roles: the date column is the longest date plus
2.5rem (`splitGrid`: 7.5rem, 8rem from `lg`) and the roles are padded 2.5rem
past the rail, measured equal at about 40px each side. Long places wrap to a
second line. "Show all work experiences" is centred under the timeline. Phones keep the dates column (`5.5rem`) with 1.5rem to the
roles. The work page keeps the ledger gutter. On phones the home timeline steps down one
size: role 17px, company 15px, dates and place 12px, 28px between roles
(before the 90% page scale). The work page keeps its sizes.

### Rows, not cards

Work and project entries are hairline separated rows. A row may have a hover
spotlight and a collapsed stack on a fine pointer, but the stack must be visible
on touch and when focused. The title is the case study link; an arrow that only
appears on hover is not a discovery mechanism.

### Stack

A grid of icon over name (three columns on phones, six from `sm`), no chip
outline: the icon is the object at 32px, the mono name its caption. Brand
colours in light mode; in dark mode `.stack-icon` greys them out and hover
brings the colour back. The icon lifts 4px on hover; nothing is revealed by it.
The work page's tool icons use the same `.stack-icon` rule.

### Header

Navigation B, the dock. At the top of the page the sticky header (`h-14`,
frosted) carries the mark, the page links from `md` (`navItemsForHost`, Resume
set apart after a hairline with an arrow icon), search and theme.

- **Desktop, scrolled past 160px**: the header folds away (transform and
  opacity) and a floating dock (`NavDock.tsx`, `DesktopDock`) takes the top
  centre: Home, Experience, Projects, Stack, GitHub, Contact, then Resume and
  theme. Icons grow under the cursor (up to 1.3, off under reduced motion) and
  the hovered one shows its label below.
- **Phones**: the header keeps the mark and theme; a dock (`PhoneDock`) is
  pinned to the bottom within thumb reach: Home, Experience, Projects, GitHub,
  Contact. The scroll to top button sits level with it in the bottom right
  corner (centred on the dock's height, never touching it at 360px), and the
  footer's bottom padding clears it.
- The section in view is lit with a brand dot (`aria-current`), read from the
  home page sections; elsewhere Home is lit.
- Docks are the only rounded `2xl` surface, frosted like the header, with one
  soft shadow. Touch targets are at least 40px, 44px on phones.

### Footer

A sign off: one row of page links (through `HostLink`) and text social links
with an arrow icon (never the ↗ character, which phones draw as an emoji), then the name set large at 7% ink as the last thing on the page, then
the year and the live New Delhi time in mono. Opened by one hairline. Not a
floating card, and no round icon buttons.

### Resume viewer

`pdfjs-dist` is dynamically imported and rasterised to canvas. It opens fit to
the frame width, not at a fixed percentage, and offers zoom, page controls and a
download. The PDF is generated from `src/data/resume/main.tex` by CI; the page
never holds a second copy.

## Motion

| Interaction    | Technique                                            | Cost         |
| -------------- | ---------------------------------------------------- | ------------ |
| Smooth scroll  | Lenis, driven by the GSAP ticker, touch stays native | JS, late     |
| Section reveal | ScrollTrigger batch, 16px rise and fade, once        | JS, late     |
| Stagger        | 60ms inside a batch that enters together             | JS, late     |
| Nav label      | 180ms translate and opacity inside an overflow mask  | CSS          |
| Row expand     | `grid-rows-[0fr]` to `[1fr]`, 300ms                  | CSS          |
| Caret          | opacity blink                                        | CSS          |
| Portrait scan  | `--cut` 0% to 62% once, dots on a canvas below it    | CSS + canvas |

Lenis owns wheel and trackpad scrolling once loaded; the native scroll position
stays the source of truth, so `scroll` listeners keep working. Anchors go
through Lenis and honour `scroll-mt-20`; do not add a second offset. Nested
scroll areas (the command palette list) carry `data-lenis-prevent`. Before
Lenis loads and under reduced motion, anchors use `scroll-behavior: smooth`.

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
