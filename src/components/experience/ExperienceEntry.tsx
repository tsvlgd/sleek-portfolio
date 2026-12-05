import type { Experience } from '@/config/Experience';
import { cn } from '@/lib/utils';

import { CompanyMark } from '../common/CompanyMark';
import { gutterGrid } from '../common/Section';
import { StatusLabel } from '../common/StatusLabel';

/**
 * One role, as an index entry: dates in the gutter, the company and role in
 * the text column, details below when the page has room for them.
 *
 * The home page renders it compact (an index, `h3`); the work page renders it
 * detailed (bullets and tools, `h2`). Same grid and same type in both, so the
 * two views read as one document at two zoom levels.
 */
export function ExperienceEntry({
  experience,
  detailed = false,
  as: Heading = 'h3',
}: {
  experience: Experience;
  detailed?: boolean;
  as?: 'h2' | 'h3';
}) {
  const end = experience.endDate;

  return (
    <div className={cn(gutterGrid, 'gap-y-1.5')}>
      {/* Two lines in the gutter on wide screens, one line above the company
          on a phone, where the gutter is too narrow for a date. */}
      <p className="text-muted-foreground col-span-2 font-mono text-[11px] leading-5 tabular-nums sm:col-span-1 sm:pt-0.5">
        <span className="text-foreground/80">{experience.startDate}</span>{' '}
        <span className="sm:block">to {end}</span>
      </p>

      <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {experience.logo ? <CompanyMark src={experience.logo} /> : null}
          <Heading className="text-foreground text-[15px] leading-6 font-semibold">
            {experience.company}
          </Heading>
          {experience.isCurrent ? <StatusLabel status="current" /> : null}
        </div>
        <p className="text-muted-foreground mt-0.5 text-sm leading-6">
          {experience.position}
          <span aria-hidden="true" className="text-border mx-1.5">
            /
          </span>
          {experience.location}
        </p>

        {detailed ? (
          <>
            <ul className="mt-3 space-y-1.5">
              {experience.description.map((line) => (
                <li
                  key={line}
                  className="text-muted-foreground before:bg-muted-foreground/50 relative max-w-xl pl-3.5 text-sm leading-6 before:absolute before:top-[0.6875rem] before:left-0 before:h-px before:w-1.5"
                >
                  {line}
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground/80 mt-3 font-mono text-[11px] leading-5">
              {experience.technologies.map((tech) => tech.name).join('  ·  ')}
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
