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
   state, so without JS everything is visible. The hidden state is opacity
   only, never `autoAlpha` or `visibility`, so links that have not been
   revealed yet stay in the tab order.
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
| `--ring`             | same as `--brand`        | same as `--brand`          | Focus rings                                     |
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
| Metadata               | JetBrains Mono | `text-[13px]`, `lg:text-sm`                                                                                                                              |
| Section label          | JetBrains Mono | `.micro-label`: 12px, uppercase, `0.14em`; the section name itself is Instrument Serif Italic 15px, normal case, same grey (owner), as is the hero title |
| Japanese labels        | system stack   | never a webfont                                                                                                                                          |

- Half sizes (`text-[15px]`, `text-[13px]`) are deliberate. Do not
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

Phones keep the earlier layout (owner): title at the top right, photo at the
left beside the words with the dot grid behind them, then the status and the
actions as one centred block. Everything below describes `sm` and up.

Two columns with one fixed gap, so no line of text can run up against the photo
(owner pick 1 of four, 2026-12-24). No corner title, no dots behind the words.

- **Words**: the name (`h1`, `4.4375rem`, bold, `-0.05em`), then one short
  sentence (`heroConfig.line`; phones use the longer `line.phone`) whose opening
  phrase is the thin orange italic: Instrument Serif Italic at 1.24em in
  `--ember`, the one place either is used. No text effects on it (owner
  rejected a write on reveal).
- **Photo**: the right column, `15.25rem` with a `2.75rem` gap. The box keeps
  the cutout's `1167 / 1190` aspect ratio, and the name starts level with the
  hair. In dark mode a faint ink rim and the glint follow the cutout's edge. No
  ring, no frame.
- **Actions**: status, then the button at the left and the email and profiles
  as equal icon squares under the shirt, centred on the photo, on one line. The
  email icon copies the address.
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
  On load the cut sweeps down once in CSS (`portrait-scan`, 1.6s) behind a 1px
  brand line, so the photo resolves out of the dots. `useHalftone.ts` draws
  the portrait only during that sweep and on a resize or theme change; under
  reduced motion it draws the final state once. Dot size follows ink per theme (bright on
  dark, dark on light, capped on light so the shirt does not fill in), and the
  dots fade toward the box's sides and feet so nothing ends in a straight line.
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

### About

One line on the page's left edge, in the regular weight (21px from `sm`, 17px
and centred on phones), beside three coding agents (owner, 2026-12-24). Two
phrases are in the hero's thin italic, in the tone they already have, never in
ember. From `sm` the gap under the label equals the gap above the next rule.
The words light up as the line nears the middle of the screen from either
direction (`ScrollLitText`); it starts fully lit, so the server render, no JS
and reduced motion all read it normally.

`AgentChat` is grey until someone points at it in dark mode; in light mode the
marks always wear their own colours (owner). The agents drift across the
whole space, each at its own height; the newest line is bright, the one before
it dimmed; twice per loop two of them charge, clash in a burst and answer back,
and twice they go quiet and swap sides. Hover, focus or a tap stops one, draws a
ring around it in its own colour, plays its small move and says what it does.
They can be dragged and thrown inside the space, and drift home afterwards.
Bubbles grow out of the icon and draw back into it; nothing pops. It stops off
screen and stands still under reduced motion. These are the only third party
colours on the page, and only while an agent is pointed at. The logos are never
redrawn.

### Weight and height of sections

Experience, Projects and Stack are compact (owner, 2026-12-24: long, bold lists
made the scroll painful). They use `sectionHeading` (20px medium, 18px on
phones) and `compactSection`. GitHub and Contact keep the larger heading and
padding: the owner likes them as they are, so leave them alone.

List names are 15px medium, descriptions 14px, facts 13px mono; nothing a
visitor reads is under 12px except the calendar's own axis. Links to the full
page sit on the heading's line ("all 13", "all details"). Group names inside a
section are the grey thin italic, not small capitals.

A project is one line on desktop and two on phones: status dot, name, what it
is, then Code, Live and the case study in fixed slots, so they line up down the
list. Pressing the line opens the detail, the tools, the status and year. It
never opens on hover, because a list that grows under the pointer moves the
next row away.

### Cursor cat

The cat stays. A pixel robot that followed the pointer replaced it for a few
minutes and the owner asked for the cat back (2026-12-24).

### Portrait

The hero portrait is the owner's own photo, `me2-cutout.png`. Drawn versions
(engraving, vector) were tried and rejected (owner).

### Command bar

One field that takes a visitor anywhere: a place on the home page, a page, a
project, a profile. The page behind blurs and holds still; only the bar's own
list scrolls. Ctrl or Cmd K and `/` open it, `?` (Shift and `/`) opens it on the
agents, `/` as the first character in the field switches agent, Escape steps
back, then closes. The single keys do nothing while someone is typing in a form.

A line that names no place goes to the chosen agent, Claude by default. Replies
are written by hand in `src/lib/agentReplies.ts` and matched in the browser: no
model is called and nothing typed leaves the page. The bar says so under every
chat, and that line stays. Facts in replies come from the config files.

It opens on what only it can do, never on a list of sections, because the dock
already has those (owner, 2026-12-24): questions about Mehfooj, a fun fact, a
surprise project, the three agents arguing, the theme and the email address.
"dark mode" or "lights off" typed as a sentence works too. Places, pages and
projects appear once typed. An answer may state only what the config or the
resume states; anything else gets "Not in my notes".

Visitors learn it exists in three quiet places: the `Ask /` button in the
header (the mark alone on phones), the same mark in the dock, and Claude inviting
them in the About conversation. A click on a floating agent opens the
bar with that agent, and so does a mouse resting on it until its ring is full
(1.1s). It counts only while the mouse has really moved onto the agent, and not
again until it has left. The mark in the header and dock is an
outlined sparkle in the text's own colour, no brand mark and no accent (owner),
with one quiet ring every six seconds until the bar has been opened once. No popups or banners.
A sentence that asks to be moved and names one place goes there on Enter, small
typing slips included (`src/lib/goTo.ts`); when only part of it fits, the agent
asks "Did you mean". All rules, no model.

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

On the home page a role is casual and short (owner, 2026-12-24): what the work
was (`headline`, 17px medium) with its length beside it, "4 months" or
"current", then the company with its mark and city on the line below. No date
column. What gets done there (`doing`) is hidden behind a plus on the
right edge, as on the project rows (owner): a press opens one line in Inter's
italic and the highlights under it. Never the thin display italic, which was
hard to read there. A thin rail joins the dots on the left edge. Exact titles, dates,
highlights and tools are on the work page.

The work page keeps two edges: dates on the page's left edge, and the roles and
everything under them at 9rem from `sm` (`7.25rem` of dates plus `1.75rem` of
padding), where the education entry starts. On both pages the first date line,
the node and the role share one 24px line box, and the rail runs unbroken from
the first node to the last. A tool with no real mark shows its name only, never
initials.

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

- Visible focus ring everywhere: 3px `--ring` (2px on screen after the zoom), 2px offset. Never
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
