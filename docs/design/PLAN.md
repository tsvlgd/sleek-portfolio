# Redesign plan: mehfooj.dev

Single source of truth for the 2026-12 redesign. Branch `design/redesign-themes`. Every iteration reads this first and updates it with the code.

## Build checklist

- [x] Audit the live site, both themes, 1440 and 390 (`audit/redesign/current/`)
- [x] Study the GlanceAgent landing site for feel only (`audit/redesign/inspiration/`)
- [x] Round 1: directions A and B as static mockups. **Rejected** (section 5)
- [x] Round 2, in the real app: global section rhythm, frosted header, Lenis and GSAP, redesigned hero, About and Experience (home and `/work-experience`), greyscale company marks
- [x] DESIGN.md updated in the same change (motion, frosted header, rhythm, gutter, Experience, company marks)
- [x] Headless checks: Lenis active, wheel scroll reaches the bottom, every reveal ends visible, reduced motion hides nothing, console clean, no overflow at 1440 and 390 in both themes
- [ ] Owner review of round 2 on the dev server
- [ ] Agentation round (needs the owner's yes to the dev dependency)
- [ ] Lighthouse mobile and desktop on a production build (stop dev first)
- [ ] `bun run build` (stop dev first)

## 1. Intent

- **Subject**: the portfolio of an AI engineer who builds agents and the backends that keep them reliable.
- **Audience**: hiring managers and founders from LinkedIn or a resume link. In five seconds: who this is, what he builds, proof it is real, how to reach him.
- **Mode**: Experience for the home page, Read for case studies and the work page.
- **Fixed**: every section and all content stays; the existing ink and paper theme, colours, brand hue, Inter and JetBrains Mono; `max-w-3xl`; SEO files and section ids; one h1; no hyphens in copy.
- **Owner taste**: sleek, editorial, typographic, compact; a transparent feel and smooth scroll; no capsules, no card grids, no gradient washes, no big type.

## 2. Research board

| Reference                            | Relevant because         | Take                                                                                         | Avoid                                                             |
| ------------------------------------ | ------------------------ | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| GlanceAgent landing (owner approved) | The owner liked its feel | Frosted surface over content, Lenis smooth scroll, gentle once only reveals, plain sentences | Its gradient, colours, pills, glass cards and product page layout |
| Round 1 Direction B work page        | The owner liked it       | Date gutter left, company and role right, quiet monochrome logos                             | Its size: too big, too spread out                                 |
| Current mehfooj.dev                  | The owner's own theme    | Tokens, type, section labels, project rows, stack, GitHub graph, footer                      | Dashed band dividers, uneven section padding, coloured logos      |

## 3. Copy

Copy is unchanged except the hero line: the LinkedIn statement's words set as one sentence, "Full stack AI engineer and AI agent engineer, working across LLMs, agentic systems and LLMOps." (`heroConfig.line`; `statement` stays for llms.txt). New visible strings: the hero status line "Open to AI engineering and product work" (the same claim as the Contact heading).

## 4. System (round 2)

- **Colour**: unchanged tokens in `globals.css`. Green only for status dots, brand only for numerals, hovers and focus.
- **Rhythm**: `Section` `py-10 sm:py-12`; hero bottom the same; one inset hairline `Divider` between sections.
- **Gutter**: `gutterGrid`, 5rem phone, 7rem from `sm`, gap 1rem or 2rem.
- **Type**: unchanged scale. h1 `text-2xl sm:text-[2rem]`; About quote `text-lg sm:text-xl`; Experience company `15px`, role `text-sm`, dates mono `11px`.
- **Transparency**: sticky header at 72% background with blur 14 and saturate 1.4; round buttons with a light blur.
- **Motion**: Lenis and GSAP ScrollTrigger, idle loaded, skipped under reduced motion; reveals below the fold only, 16px, 0.7s, once.

## 5. Directions

### Round 1: A (Glass column) and B (Glass grid). Rejected 2026-12-05

Owner's reasons:

- Removed sections that were never asked to go (GitHub contributions and everything from Projects on).
- The gradient was copied from GlanceAgent instead of taken as a feeling; the page read as a generic dashboard, with cards and gaps standing in for layout.
- Capsule components (pill chips) and too much colour.
- The prose, both themes and the sleekness of the existing site were lost.
- Kept from it: the B work page structure (date gutter, company and role, quiet logos), but smaller and tighter.

Lesson: removal is never the default on this site, and "take inspiration" means take the feel, not the palette or the components.

### Round 2: the index ledger (built, awaiting review)

Idea: the top of the page reads as one ruled ledger. A single left gutter carries mono labels in the register of the Experience dates: the hero's rows (the title, Status, Reach), the About quote's hanging indent, and every Experience date. Name, line, quote and company names all start on one second edge.

Bold move, spent once: the cutout portrait stands on the hero's first hairline at the right edge and fades into it. That fade is the page's transparency, made of the paper itself; the frosted header is the other transparent surface.

The first build kept the portrait in the gutter and the old hero order; the main session judged it too close to the old hero, so the hero was recomposed as ledger rows.

## 6. Section map

| Section                                  | Claim                   | Layout                                                                                         | Changed in round 2 |
| ---------------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------- | ------------------ |
| Hero                                     | Who, what, how to reach | Portrait in gutter; status line, name, title and email; statement and actions on the text edge | Yes                |
| About                                    | How he works            | Label, then the sentence as a pull quote with a hanging indent, first clause in ink            | Yes                |
| Experience                               | Where he worked         | Dates in gutter, mark, company, Current, role and location                                     | Yes                |
| Projects, Stack, GitHub, Contact, Footer | Unchanged               | Unchanged                                                                                      | Rhythm only        |
| /work-experience                         | Full detail             | Same entry, bullets and a mono tools line; Education in the same grid                          | Yes                |

## 7. Iteration log

| Date       | Change                                                  | Why                                                                 |
| ---------- | ------------------------------------------------------- | ------------------------------------------------------------------- |
| 2026-12-05 | Audit, inspiration study, directions A and B as mockups | Owner asked for a redesign in both themes                           |
| 2026-12-05 | A and B rejected; round 2 built in the app              | Owner: keep content and theme, take only the feel, redesign the top |

## 8. Decisions

| #   | Decision                                                                     | By    | Date       |
| --- | ---------------------------------------------------------------------------- | ----- | ---------- |
| D1  | Directions A and B rejected                                                  | owner | 2026-12-05 |
| D2  | Keep all sections and content, existing theme and colours, `max-w-3xl`       | owner | 2026-12-05 |
| D3  | Lenis and GSAP ScrollTrigger approved, lazy loaded, off under reduced motion | owner | 2026-12-05 |
| D4  | Company logos as small greyscale marks, consistent in both themes            | owner | 2026-12-05 |

## 9. What and why (for the owner)

- **Why sections felt uneven**: the hero, About and the dashed dividers each brought their own spacing. Now `Section` owns one padding and the divider is a single hairline, so every gap is the same.
- **Why the logos looked noisy**: two were dark squares and two were transparent marks in brand colours. They are now transparent masks painted in the text colour, so they are one set in both themes.
- **How smooth scroll is safe this time**: an earlier Lenis setup broke scrolling because nothing drove its frame loop. Now GSAP's ticker drives it, it loads only after the page has painted, and reduced motion skips it entirely.
