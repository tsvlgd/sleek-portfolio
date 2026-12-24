import { experiences } from '@/config/Experience';
import { cn } from '@/lib/utils';

import { AnimateInView } from '../common/AnimateInView';
import { CompanyMark } from '../common/CompanyMark';
import { StatusLabel } from '../common/StatusLabel';

/**
 * Experience as a timeline: dates in the gutter, one rail down the gutter's
 * right edge with a node per role, the current role's node alive.
 *
 * The work page. The home page shows the same roles as one line each (Work).
 *
 * Pointing at one role quiets the others. The fade lives on an inner wrapper,
 * not on the `li`: the scroll reveal leaves an inline opacity on the `li`
 * when it finishes, which would override a class on the same element.
 */
/**
 * The timeline's columns. From sm the dates (116px) and the roles' padding
 * (28px) add up to 144px, the same second edge as `gutterGrid`, so the roles
 * start where the About quote, the education entry and the work page's text
 * start. The longest date is 86px, which leaves about 30px on each side of the
 * rail; on phones it is 79px, with about 13px on each side.
 */
const timelineGrid =
  'grid grid-cols-[5.75rem_minmax(0,1fr)] sm:grid-cols-[7.25rem_minmax(0,1fr)]';

export function ExperienceTimeline() {
  return (
    <ol className="group/list">
      {experiences.map((e, i) => {
        const first = i === 0;
        const last = i === experiences.length - 1;
        return (
          <AnimateInView as="li" key={e.company}>
            <div
              className={cn(
                timelineGrid,
                'transition-opacity duration-300 group-hover/list:opacity-35 hover:!opacity-100',
                'pb-12',
              )}
            >
              {/* Gutter: dates, with the rail and node on its right edge. */}
              <div className="relative">
                {/* The first line shares the role's 24px line box, so date, node
                    and role sit on one line at every size. */}
                <p className="text-muted-foreground font-mono text-xs whitespace-nowrap tabular-nums lg:text-[13px]">
                  <span className="text-foreground/80 block leading-6">
                    {e.startDate}
                  </span>
                  <span className="-mt-0.5 block leading-4">
                    to {e.endDate}
                  </span>
                </p>
                {/* One unbroken line from the first node to the last. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'bg-border absolute right-0 w-px',
                    first ? 'top-3' : 'top-0',
                    last ? 'h-3' : '-bottom-12',
                  )}
                />
                {/* 11px, centred on the first 24px line and on the rail. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'border-background absolute top-[6.5px] -right-[5px] size-[11px] rounded-full border-2',
                    e.isCurrent ? 'bg-emerald-500' : 'bg-muted-foreground/60',
                  )}
                >
                  {e.isCurrent ? (
                    <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60 motion-reduce:hidden" />
                  ) : null}
                </span>
              </div>

              <div className="min-w-0 pl-5 sm:pl-7">
                {/* Role first, the company under it with its mark, then the
                    place. Every line, the highlights and the tools share one
                    left edge; the mark sits inline with the company name it
                    belongs to rather than floating between lines. */}
                <div className="flex flex-wrap items-center gap-x-2.5">
                  <h2 className="text-foreground text-lg leading-6 font-semibold tracking-tight sm:text-xl sm:leading-6 lg:text-[22px] lg:leading-6">
                    {e.position}
                  </h2>
                  {e.isCurrent ? <StatusLabel status="current" /> : null}
                </div>

                <p className="text-foreground/75 mt-1 flex items-center gap-2 text-base leading-6">
                  {e.logo ? (
                    <CompanyMark
                      src={e.logo}
                      className="size-4 sm:size-[18px] lg:size-5"
                    />
                  ) : null}
                  {e.company}
                </p>
                <p className="text-muted-foreground mt-1 font-mono text-xs lg:text-[13px]">
                  {e.location}
                </p>

                <ul className="mt-5 space-y-2.5">
                  {e.highlights.map((line) => (
                    <li
                      key={line}
                      className="text-foreground/80 before:bg-muted-foreground/60 relative text-base leading-7 before:absolute before:top-3.5 before:-left-3 before:h-px before:w-2"
                    >
                      {line}
                    </li>
                  ))}
                </ul>
                <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
                  {e.technologies.map((t) => (
                    <li
                      key={t.name}
                      className="group text-muted-foreground hover:text-foreground flex items-center gap-2 text-[15px] transition-colors"
                    >
                      {t.icon ? (
                        <span className="stack-icon flex size-[22px] items-center justify-center [&_svg]:size-full">
                          {t.icon}
                        </span>
                      ) : null}
                      {t.name}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </AnimateInView>
        );
      })}
    </ol>
  );
}
