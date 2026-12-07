import { experiences } from '@/config/Experience';
import { cn } from '@/lib/utils';

import { AnimateInView } from '../common/AnimateInView';
import { CompanyMark } from '../common/CompanyMark';
import { gutterGrid } from '../common/Section';
import { StatusLabel } from '../common/StatusLabel';

/**
 * Experience as a timeline: dates in the gutter, one rail down the gutter's
 * right edge with a node per role, the current role's node alive.
 *
 * The home page renders it as an index (role, company with its mark, place,
 * `h3`). The work
 * page renders the same entries opened up (one line highlights and the tools
 * with their icons, `h2`), so the two read as one document at two zoom levels.
 *
 * Pointing at one role quiets the others. The fade lives on an inner wrapper,
 * not on the `li`: the scroll reveal leaves an inline opacity on the `li`
 * when it finishes, which would override a class on the same element.
 */
export function ExperienceTimeline({
  detailed = false,
}: {
  detailed?: boolean;
}) {
  const Heading = detailed ? 'h2' : 'h3';

  return (
    <ol className="group/list">
      {experiences.map((e, i) => {
        const last = i === experiences.length - 1;
        return (
          <AnimateInView as="li" key={e.company}>
            <div
              className={cn(
                gutterGrid,
                // A little wider on phones so "to Oct 2026" stays on one line.
                'max-sm:grid-cols-[5.5rem_minmax(0,1fr)]',
                'transition-opacity duration-300 group-hover/list:opacity-35 hover:!opacity-100',
                detailed ? 'pb-12' : 'pb-7 sm:pb-9',
              )}
            >
              {/* Gutter: dates, with the rail and node on its right edge. */}
              <div className="relative">
                <p
                  className={cn(
                    'text-muted-foreground pr-3 font-mono leading-6 whitespace-nowrap tabular-nums sm:pr-6 lg:text-[13px]',
                    detailed ? 'text-xs' : 'text-[11px] sm:text-xs',
                  )}
                >
                  <span className="text-foreground/80">{e.startDate}</span>
                  <span className="block">to {e.endDate}</span>
                </p>
                <span
                  aria-hidden="true"
                  className={cn(
                    'bg-border absolute top-2 right-0 w-px',
                    last
                      ? 'h-3'
                      : detailed
                        ? '-bottom-12'
                        : '-bottom-7 sm:-bottom-9',
                  )}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'border-background absolute -right-[5px] size-[11px] rounded-full border-2',
                    // Centred on the role's line: the larger role text sits
                    // 2px lower in its line box than the 16px phone size.
                    detailed ? 'top-2' : 'top-1.5 sm:top-2',
                    e.isCurrent ? 'bg-emerald-500' : 'bg-muted-foreground/60',
                  )}
                >
                  {e.isCurrent ? (
                    <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60 motion-reduce:hidden" />
                  ) : null}
                </span>
              </div>

              <div className="min-w-0">
                {/* Role first, the company under it with its mark, then the
                    place. Every line, the highlights and the tools share one
                    left edge; the mark sits inline with the company name it
                    belongs to rather than floating between lines. */}
                <div className="flex flex-wrap items-center gap-x-2.5">
                  <Heading
                    className={cn(
                      'text-foreground leading-6 font-semibold tracking-tight sm:text-xl lg:text-[22px]',
                      detailed ? 'text-lg' : 'text-base',
                    )}
                  >
                    {e.position}
                  </Heading>
                  {e.isCurrent ? <StatusLabel status="current" /> : null}
                </div>
                <p
                  className={cn(
                    'text-foreground/75 mt-1 flex items-center gap-2 leading-6 lg:text-base',
                    detailed ? 'text-[15px]' : 'text-sm sm:text-[15px]',
                  )}
                >
                  {e.logo ? (
                    <CompanyMark
                      src={e.logo}
                      className="size-4 sm:size-[18px] lg:size-5"
                    />
                  ) : null}
                  {e.company}
                </p>
                <p
                  className={cn(
                    'text-muted-foreground/80 mt-1 font-mono lg:text-[13px]',
                    detailed ? 'text-xs' : 'text-[11px] sm:text-xs',
                  )}
                >
                  {e.location}
                </p>

                {detailed ? (
                  <>
                    <ul className="mt-5 space-y-2.5">
                      {e.highlights.map((line) => (
                        <li
                          key={line}
                          className="text-foreground/80 before:bg-muted-foreground/60 relative text-[15px] leading-7 before:absolute before:top-3.5 before:-left-3 before:h-px before:w-2 lg:text-base"
                        >
                          {line}
                        </li>
                      ))}
                    </ul>
                    <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
                      {e.technologies.map((t) => (
                        <li
                          key={t.name}
                          className="group text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm transition-colors lg:text-[15px]"
                        >
                          <span className="stack-icon flex size-5 items-center justify-center lg:size-[22px] [&_svg]:size-full">
                            {t.icon}
                          </span>
                          {t.name}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
            </div>
          </AnimateInView>
        );
      })}
    </ol>
  );
}
