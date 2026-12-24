'use client';

import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';
import { useId, useState } from 'react';

import { CompanyMark } from '../common/CompanyMark';

export interface JobRowProps {
  headline: string;
  company: string;
  place: string;
  length: string;
  logo?: string;
  isCurrent: boolean;
  isLast: boolean;
  doing: string;
  highlights: string[];
}

/**
 * One job on the home page. Closed, it is only the work, its length and the
 * company; pressing the line opens what was done there, exactly as the project
 * rows do. The panel stays in the document while closed, so search engines read
 * it, and `inert` keeps the keyboard out.
 */
export function JobRow(job: JobRowProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div
      className={cn(
        'group relative pl-4 transition-opacity duration-300 group-hover/list:opacity-45 focus-within:!opacity-100 hover:!opacity-100',
        !job.isLast && 'pb-6',
      )}
    >
      {/* The rail, from this dot to the next one, however tall the row is. */}
      {job.isLast ? null : (
        <span
          aria-hidden="true"
          className="bg-border absolute top-3 -bottom-3 left-[2.5px] w-px"
        />
      )}
      <span
        aria-hidden="true"
        className={cn(
          'ring-background absolute top-[9px] left-0 size-1.5 rounded-full ring-4',
          job.isCurrent ? 'bg-emerald-500' : 'bg-muted-foreground',
        )}
      >
        {job.isCurrent ? (
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60 motion-reduce:hidden" />
        ) : null}
      </span>

      <div className="relative flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h3 className="text-[17px] leading-6 font-medium tracking-tight">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((value) => !value)}
                // The whole line is the button.
                className="cursor-pointer text-left after:absolute after:inset-x-0 after:-inset-y-2 after:content-['']"
              >
                {job.headline}
              </button>
            </h3>
            <p
              className={cn(
                'font-mono text-[13px]',
                job.isCurrent
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-muted-foreground',
              )}
            >
              {job.length}
            </p>
          </div>
          <p className="text-foreground/75 mt-1 flex flex-wrap items-center gap-x-2 text-sm leading-5">
            {job.logo ? <CompanyMark src={job.logo} /> : null}
            {job.company}
            <span className="text-muted-foreground">{job.place}</span>
          </p>
        </div>
        <Plus
          aria-hidden="true"
          className={cn(
            'text-muted-foreground group-hover:text-foreground size-4 shrink-0 transition-[rotate,color] duration-300 ease-out',
            open && 'text-foreground rotate-45',
          )}
        />
      </div>

      <div
        id={panelId}
        inert={!open}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <div className="max-w-[40rem] pt-3 pr-8 text-sm leading-6 text-pretty">
            {/* Inter's own italic, which stays readable at this size. */}
            <p className="text-foreground/85 [font-family:var(--font-inter-italic)] italic">
              {job.doing}
            </p>
            <ul className="text-muted-foreground mt-1.5 space-y-1">
              {job.highlights.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
