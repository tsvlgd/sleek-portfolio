# Design system: mehfooj.dev

Binding, not advisory. Every UI change is checked against this file, and a change
that contradicts it either updates this file in the same commit or does not ship.

## Concept: ink on paper

A portfolio for an AI engineer who reads terminals. The surface is a document:
warm white paper in light mode, warm black in dark mode, hairline rules, generous
negative space. The site is one page plus the resume (owner, 2026-12-25).

The material is technical without costume. No green on black, no Matrix rain, no
fake `~/user@host` shell. The one trace of a terminal is the grey caret beside
the name in the header.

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
2. **Glass on named surfaces only**: the header, the two docks, the command bar,
   the contact panel, the panel of the job held now and the round back to top
   button. One recipe in `globals.css` (`.glass`): the page's own tone at part
   strength, a blur, a fine bright top edge, a hairline and a soft shadow.
   Neutral, never tinted. The two panels on the page are clearer (`.glass-pane`):
   what shows through is the light that moves with the scroll. Their blur
   dissolves the page's grid, and no grid of their own lies behind them: lines
   under the text spoiled it (owner). The agents and their bubbles use
   `.glass-still`, the same look without a filter, because they never stop
   moving. No section or row is ever glass, and no layer under it blurs the
   whole screen. Where transparency is unsupported or refused, the tint is 97%.
3. **Only `transform`, `opacity` and `color` animate.** Three exceptions: a
   row that opens (`grid-template-rows`), the wire of an open project (a stroke
   offset) and the portrait's scan on load.
4. **Every animation respects `prefers-reduced-motion`.** Under reduce, Lenis
   and GSAP are never loaded and the page scrolls natively.
5. **Scroll reveal is small, one way, and never hides the first screen.**
   Elements marked `data-reveal` (`AnimateInView`) that start below the fold
   rise 16px and fade in once, 0.5s on the site's curve, 60ms stagger. Anything on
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
| `--muted-foreground` | `oklch(0.5 0 0)`         | `oklch(0.68 0 0)`          | Supporting copy                                 |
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
- **No coloured wash or gradient**, with one named exception: the section wash
  behind the page (see Background lights).
- **Green is status only.** A live or current dot. Never decorative.
- **`--accent` is a surface token, not the brand hue.** shadcn components use it
  for hover backgrounds; do not repoint it at `--brand`.
- Depth is a hairline and a translucent tint. Shadows belong to glass only.
- The big footer name takes its colour from two tokens, `--footer-name-top` and
  `--footer-name-foot`.

## Typography

Two voices. Inter carries everything a visitor reads. Instrument Serif Italic
marks a name or a phrase, never a sentence. Every role is a utility in
`globals.css`; a component picks one and never sets its own size and weight.

| Role           | Family                  | Size and weight           | Used for                                         |
| -------------- | ----------------------- | ------------------------- | ------------------------------------------------ |
| Hero name      | Inter                   | 66px, 700                 | The `h1`                                         |
| Hero line      | Inter, opening in serif | 22px, 500                 | The sentence under the name                      |
| `type-mark`    | Instrument Serif Italic | 24px                      | The name in the header                           |
| `type-heading` | Inter                   | 20px, 23px from `sm`, 600 | Section headings, `h2`                           |
| `type-lead`    | Inter                   | 17px, 21px from `sm`      | The About sentence                               |
| `type-row`     | Inter                   | 16px, 500                 | Role and project names, `h3`                     |
| `type-body`    | Inter                   | 15px on a 24px line       | Text inside an open row, section intros          |
| `type-ui`      | Inter                   | 14px, 500                 | Links, buttons, form labels                      |
| `type-note`    | Inter                   | 14px, tabular figures     | Dates, places, taglines, facts, the colophon     |
| `type-accent`  | Instrument Serif Italic | 18px                      | Section numerals and names, group names          |
| `type-chapter` | Instrument Serif Italic | 24px                      | Project chapter names                            |
| `type-quote`   | Instrument Serif Italic | 21px                      | The one line inside an open project              |
| `type-entry`   | Inter 500               | 17px                      | Project titles                                   |
| `.label-jp`    | system stack            | 12px                      | Japanese labels, never a webfont                 |
| Header caret   | JetBrains Mono          | 12px                      | The path typed beside the name, and nothing else |

- No monospace anywhere else, and no uppercase register. Mono dates and links
  read as a font left over from another site (owner). Figures line up through
  `tabular-nums`.
- Nothing a visitor reads is under 14px, except the Japanese labels, the chat
  bubbles' small notes, key caps and the calendar's axis.
- The serif italic is never set under 18px: smaller, it was hard to read.

## Layout and rhythm

- Content axis: `mx-auto w-full max-w-3xl px-4`.
- Section rhythm: `Section` owns it, `py-8 sm:py-10`. Between sections sits one `Divider`: a hairline
  inset to the text column, nothing wider than the text and no band of its own.
  No section sets its own vertical padding, and a list never closes with a rule
  of its own, or two rules would sit one above the other.
- **Page scale: none.** The site used to render at 90% (`zoom` on `html`). Sizes
  are now what the code says. The hero's own values were reduced to match, so
  it grew by about 3% while the sections grew by 10 to 25%. The docks keep
  `zoom: 0.9`, because the owner approved them at that size.
- The GitHub contribution grid is the one element wider than a phone. Keep it in
  an `overflow-x-auto` wrapper so it never widens the document. Squares are
  CSS variables: about 10px with 3px gaps from `sm`, 7px with 2px on phones, so the
  phone swipe is short (about 50 to 130px) but still there (owner).

## Components

### Actions

Three styles, defined once in `src/components/common/ActionLink.tsx`:

- **Primary**: ink fill, paper text, `rounded-full`, one per view, `min-h-11`.
- **Secondary**: hairline border, transparent fill, brand on hover.
- **Text**: quiet inline link, underline on hover, brand on hover.

Do not invent a fourth.

### Leaving

Every link that opens another site ends in `LinkArrow`, one component. Pointed
at, focused or tapped, the arrow slides out to the upper right and its twin
slides in from the lower left, 250ms, in a clipped box. The profile icons in the
hero leave the same way without an arrow. The resume opens in the same tab, so
there a thin light runs along the header's lower edge until the page is there.
Both only watch the click. Nothing delays or intercepts it, and there is no page
transition: that is what once made the theme switch feel slow.

### Status

A green dot or the word in green: a job held now, a project that is running,
open to work. Nothing else carries a status mark.

### Section label

```tsx
<SectionLabel index="02" label="Experience" jp="経歴" />
```

Renders the numeral in brand, a hairline, the name in the thin italic, and an
optional Japanese word in the system stack. Never a dash character. The heading
under it is `SectionHeading`.

### Hero

Phones keep the earlier layout (owner): title at the top right, photo at the
left beside the words with the dot grid behind them, then the status and the
actions as one centred block. Everything below describes `sm` and up.

Two columns with one fixed gap, so no line of text can run up against the photo
(owner pick 1 of four, 2026-12-24). No corner title, no dots behind the words.

- **Words**: the name (`h1`, `4.125rem`, bold, `-0.05em`), then one short
  sentence (`heroConfig.line`; phones use the longer `line.phone`) whose opening
  phrase is the thin orange italic: Instrument Serif Italic at 1.24em in
  `--ember`, the one place either is used. No text effects on it (owner
  rejected a write on reveal).
- **Photo**: the right column, `13.375rem` with a `2.5rem` gap. The box keeps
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
  clipped by `me2-portrait-mask.png`, a 15 KB alpha mask; never use the photo
  itself as a CSS mask, because CSS images skip the image optimiser.
- **Halftone portrait** (owner pick E from the dot portrait mockups, phones
  and desktop): the photo ends at `--cut` (62% of its height) and below it the
  portrait continues in dots drawn from `me2-portrait-dots.png` (a 72 column greyscale
  map of the cutout, 3 KB), inside the 3D layer so they turn with the head.
  On load the cut sweeps down once in CSS (`portrait-scan`, 1.6s) behind a 1px
  brand line, so the photo resolves out of the dots. `useHalftone.ts` draws
  the portrait only during that sweep and on a resize or theme change; under
  reduced motion it draws the final state once. Dot size follows ink per theme (bright on
  dark, dark on light, capped on light so the shirt does not fill in), and the
  dots fade toward the box's sides and feet so nothing ends in a straight line.
- **Portrait motion**: the portrait turns toward the pointer anywhere on the
  page, at most 12 degrees sideways and 6 up or down, pivoted near the head so
  it reads as a neck turning. The pointer only sets a target; one loop in
  `Hero.tsx` eases toward it and stops on arrival. The response is soft near the
  face and levels off far away. A finger gets a third of the turn, with passive
  listeners, so it never holds up a scroll. Off under reduced motion.
- **Portrait source**: `me2-portrait.webp` (65 KB), cut again from `me2.png` at
  full resolution. The old cutout kept a white halo and bright specks from the
  photo's background. The new one has a soft alpha worked out from that
  background, calmer hair highlights, a light denoise on the skin and less shine
  on the cheek. Eyes and mouth are untouched, no area is lighter than the
  original, and nothing was redrawn or generated. The mask, the glint ring
  (`me2-portrait-edge.png`) and the dot map come from the same alpha: change one
  and regenerate all. `me2.png` and `me2-cutout.png` stay as the originals.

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

### Projects

A reading list, set like the contents of a book. Each category is a chapter:
its name in the thin italic, in its own column on desktop and above the list on
phones. One straight hairline runs down the entries with a short branch to each
and fades out at the end. An entry is its title, a faint leader to the plus, and
what it is beneath. No dividers, no status dots; a running deployment carries
the word Live in green, and nothing else does.

Pressing the title or its line opens the entry. It never opens on hover, because
a list that grows under the pointer moves the next entry away. The page inside
holds one line in the italic, the tools as a sentence, the links and the year.
A project that is not a running deployment says "Visit the website", not "Open
it live". There are no case study pages. The list ends in one link, "More on GitHub"; the
projects that are not featured stay in the config for the command bar and the
agents.

**Wires belong to a press, never to rest** (owner, who tried them permanently
and took them out). Opening a project draws one thin accent wire from its
hairline into the three parts of the page, with a single soft pulse; closing
draws it back. This is
the one exception to the transform and opacity rule: a stroke offset, inside a
32px gutter, once per press, with no scroll listener and no frame loop.

### Cursor cat

The cat stays. A pixel robot that followed the pointer replaced it for a few
minutes and the owner asked for the cat back (2026-12-24).

### Background lights

`FieldLight`, two quiet layers behind everything, both kept by the owner. They
move by transform and opacity only, rest when they have arrived, and are off
under reduced motion. One set of tokens per theme (`--light`, `--wash-*`).

- **The light**: one soft neutral glow, white at 3.8% on black, ink at 3.6% on
  paper. It drifts after the pointer and, on a scroll, settles beside the
  section in view. The grid is drawn again inside it, so the lines come up
  slightly where it falls.
- **The wash**, the scroll effect: one wide soft disc, absent over the hero, up
  with the first section, then a small shift to one side and a change of size at
  each one. It is painted at full strength and faded as a layer, or it would
  break into rings. Blue on paper, taken from the contribution
  graph. On black a warm grey from the brand's amber at a quarter of the strength,
  with smaller, slower moves: anything brighter hurt the
  eyes in the dark (owner). When unsure, go weaker. The two lights settle on
  opposite sides, so they never add up.

**This is the owner's named exception (2026-12-25) to the one hue rule and to the
rule against coloured washes.** It covers this component and nothing else.

The idea came from samsonzhang.com, which blurs two flat discs over the whole
screen, recolours them per project and pulses them without end. Only the
thought that the light belongs to the section was taken.

Keep both this faint. Muted text must stay at 4.5:1 or more on top of them;
`--muted-foreground` moved two points when they arrived, to pay for them.

### Command bar

One field that takes a visitor anywhere: a place on the home page, a page, a
project, a profile. The page behind dims and holds still; only the bar's own
list scrolls. Ctrl or Cmd K and `/` open it, `?` (Shift and `/`) opens it on the
agents, `/` as the first character in the field switches agent, Escape steps
back, then closes. The single keys do nothing while someone is typing in a form.

A line that names no place goes to the chosen agent, Claude by default. Replies
are written by hand in `src/lib/agentReplies.ts` and matched in the browser: no
model is called and nothing typed leaves the page. The bar carries no note
about it (owner, 2026-12-25); an agent that is asked says so. Facts in replies come from the config files.

It opens on both of its jobs, so nobody takes it for a chat only (owner,
2026-12-25): one row of sections under "Go to", then questions about Mehfooj, a
fun fact, a surprise project, the three agents arguing, the theme and the email
address. The field and the buttons that open it name both jobs too.
"dark mode" or "lights off" typed as a sentence works too. Projects and
profiles appear once typed. An answer may state only what the config or the
resume states; anything else gets "Not in my notes".

Visitors learn it exists in three quiet places: the `Go or ask /` button in the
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

One list, on the home page only (owner, 2026-12-25, after deepakmodi.dev). Each
row: a 48px rounded logo tile (44px on phones), the role with `@ Company` under
it, the dates over the place on the right, and a plus that turns into a cross.
Hairlines between rows. The company name links to its own site with an arrow;
a company with no verified site has no link. The panel opens on the role's left
edge with `doing` in Inter's italic and the highlights below it.

The tiles are the logos from each company's LinkedIn page, in
`public/companies/`. They wear their colours in light mode only. In dark mode
they are greyscale on a dark tile, and a logo made for white paper
(`logoOnWhite`) is inverted so it stays legible.

**On trial (2026-12-25): "Now first".** The build currently shows another layout
for the owner to judge. The current job stands on one glass panel, a step
larger, with a green Now and "since Nov 2026"; under "Before that" the earlier
jobs are a smaller list whose logos are joined by one straight line. Company and
place share a line. Logos, links and the text a row opens are as above, and
`isCurrent` decides the panel. If the owner keeps it, it replaces the paragraph
above; if not, the row layout returns.

### Rows, not cards

Work and project entries are hairline separated rows. A plus is the sign that a
row opens, and it is visible without a pointer.

### Stack

A grid of icon over name (four columns on phones, six from `sm`, nine from
`md`), no chip outline: the icon is the object at 32px, the name its caption.
Brand colours in light mode; in dark mode `.stack-icon` greys them out and hover
brings the colour back. The icon lifts 4px on hover; nothing is revealed by it.

### Header

At the top of the page: the name in the thin italic, then Contact, Resume, Ask
and the theme (owner approved, 2026-12-25). Icons are 18px with a 1.75 stroke.
Links and icons rest in grey (75% ink, at least 5:1 with the page passing under
the glass) and come up to full ink on hover and focus. The name is a soft grey
that fades from 94% to 80% ink toward the foot, always a step brighter than the
links, and full ink on hover and focus. The caret is a step quieter than both.

- **Caret**: after the name, a grey block caret that blinks slowly. Point at or
  focus Contact, Resume or Ask and it types that control's path in JetBrains
  Mono, 30ms a letter, then takes it back. On the resume page it rests on
  `/resume`. It sits out of the flow, so nothing shifts; it is decorative and
  hidden from assistive technology; phones get the caret alone; under reduced
  motion it stands still. This is not a shell prompt and must not become one.
- **Light**: a neutral light runs along the lower hairline under the pointer.
  Nothing runs when the pointer is elsewhere.

### Docks

Owner approved as they are: do not restyle them.

- **Desktop, once About reaches the top**: the header folds away (transform and
  opacity) and a floating dock (`DesktopDock`) takes the top centre: Home,
  Experience, Projects, Stack, GitHub, Contact, then Resume, Ask and theme.
  Icons grow under the cursor (up to 1.3, off under reduced motion) and the
  hovered one shows its label below.
- **Phones**: the header stays; a dock (`PhoneDock`) is pinned to the bottom
  within thumb reach: Home, Experience, Projects, GitHub, Contact. The back to
  top button sits level with it in the bottom right corner and never touches it,
  even at 360px. The footer's bottom padding clears both.
- The section in view is lit with a brand dot that travels (`aria-current`).

### Contact

A section of the home page, not a page. One compact glass panel: name and email
side by side from `sm`, a message field of two lines that grows with the text,
then Send message on the left and the email address with its copy button on the
right. The profiles are in the hero and the footer, so they are not repeated
here (owner). Errors appear under their field, and the result beside the button.
The form is in the server HTML, in plain code with no form library, so it is
always there.

### Footer

A sign off. First the name, large and centred by its letters (owner), 82% of the
column wide, 73% on phones: the contribution graph's blue on paper, grey on
black. Its tone falls off toward the foot but never to nothing: the tail of the
j must always show, or it reads as an i.

Then the year running out (`YearLeft`): the footer's ordinary hairline with one
soft beat of light a second in the wash's colour, "6 days left in 2026" in the
sans, and one line in the thin italic beneath. Whole days, no clock. Above 182
days the line is "start what you keep putting off"; from 182 down it is "you
will not get them back". The last day reads "The last day of 2026", and on the
first of January it starts over by itself. A row of 52 week marks and a clock to
the second were tried here and rejected (owner). The copyright year is read
after the page loads, never while rendering, or every January would begin with a
hydration error.

Then one centred row, at every width: Resume, GitHub, LinkedIn
and X. Only links that lead somewhere else (owner): whoever gets here has just
passed every section. On the resume the first one says Portfolio instead, since
a page never links to itself. The outside ones carry an arrow icon, never the ↗
character, which phones draw as an emoji. Under them the
copyright line. Not a floating card, and no round icon buttons.

### Resume viewer

`pdfjs-dist` is dynamically imported and rasterised to canvas. It opens fit to
the frame width, not at a fixed percentage, and offers zoom, page controls and a
download. The PDF is generated from `src/data/resume/main.tex` by CI; the page
never holds a second copy.

## Motion

One curve, `cubic-bezier(0.22, 1, 0.36, 1)`, which is also what `ease-out`
resolves to. Three durations: **160ms** (the default) for colour under a pointer,
**300ms** for anything that opens, folds or changes places, **500ms** for what
travels a distance. A jump to a section takes 1s whatever the distance.

The lights, the wire and the arrows never loop. Two things do, by name: the
header's caret, and the beat of light on the footer's rule (owner). Reduced motion
stops both.

| Interaction      | Technique                                                    | Cost         |
| ---------------- | ------------------------------------------------------------ | ------------ |
| Smooth scroll    | Lenis, driven by the GSAP ticker, touch stays native         | JS, late     |
| Section reveal   | ScrollTrigger batch, 16px rise and fade, once                | JS, late     |
| Row expand       | `grid-rows-[0fr]` to `[1fr]`, 300ms                          | CSS          |
| Project wires    | stroke offset, 520ms, only when something opens              | CSS          |
| Leaving arrow    | two glyphs, transform, 250ms                                 | CSS          |
| Leaving light    | transform and opacity, 800ms a pass, until the page is there | compositor   |
| Year countdown   | one beat of light on the rule, 1s, endless, named exception  | CSS          |
| Header to dock   | transform and opacity, 300ms                                 | CSS          |
| Background light | eased transform, only while moving                           | JS           |
| Section wash     | transform and opacity, 1.2s or 2.2s, once per section        | CSS          |
| Portrait turn    | eased custom properties, only while moving                   | JS           |
| Portrait glint   | one rotating wedge under a still mask, off off screen        | compositor   |
| Portrait scan    | `--cut` 0% to 62% once, dots on a canvas below it            | CSS + canvas |

Rules that keep it smooth:

- Scrolling renders no React. The back to top ring is written to the DOM, and
  state changes only when something appears, leaves or is lit.
- Nothing runs off screen: the glint, the dot field and the agents all stop.
- Do not animate a registered custom property in a loop. It recalculates styles
  on every frame, on the main thread.
- The theme changes at once. A page wide crossfade (View Transitions) was tried
  and delayed it by a quarter of a second or more.

Lenis owns wheel and trackpad scrolling once loaded; the native scroll position
stays the source of truth, so `scroll` listeners keep working. Anchors go
through Lenis and honour `scroll-mt-20`; do not add a second offset. Nested
scroll areas (the command palette list) carry `data-lenis-prevent`. Before
Lenis loads and under reduced motion, anchors use `scroll-behavior: smooth`.

## Accessibility

- Visible focus ring everywhere: 2px `--ring`, 2px offset (3px inside the docks,
  which render at 90%). Never
  `outline: none` without a replacement ring.
- Body text at least 7:1 against the page. `muted-foreground` at least 4.5:1.
- Every hover affordance has a focus twin.
- Touch targets at least 44px on mobile. The footer links are the exception: 32px
  rows, each as wide as its column (owner).
- One `h1` per page, sections use `h2`, rows use `h3`.
- Skip to content link. Palette and menus close on Escape.
- Marquee duplicates, if ever reintroduced, are `aria-hidden`.

## Content rules

- **The resume is the source of truth.** Roles, titles, dates, companies,
  locations and project names come from `src/data/resume/main.tex`. If the site
  and the resume disagree, the site is wrong.
- `src/config/*.tsx` owns all editable content.
- **`live` means deployed and usable.** A public repository without a deployment
  is `active`. Never label a repository as live.
- Only publicly verifiable work, or work in progress with no link. Never present
  a fork as original.
- No invented metrics, screenshots or testimonials.
- **No em dashes and no hyphenated compounds in prose.** Write "full stack", not
  "full-stack"; "end to end", not "end-to-end". Hyphens are allowed in code
  identifiers, URLs and slugs.
- Taglines and descriptions describe the product, not the machinery. No XML
  parsing, React loops or framework names in a tagline. Lead with what it does for a
  person.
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
