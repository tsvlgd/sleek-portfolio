'use client';

import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useId, useState } from 'react';

import { LinkArrow } from '../common/LinkArrow';
import { RowPanel, RowToggleIcon } from '../common/RowPanel';

export interface JobRowProps {
  headline: string;
  company: string;
  website?: string;
  place: string;
  dates: string;
  /** The job held now: a step larger, with the word above it. */
  lead?: boolean;
  logo: string;
  logoOnWhite?: boolean;
  doing: string;
  highlights: string[];
}

/**
 * The company's own logo in a rounded tile. In colour on light; on dark it is
 * grey and light on dark, screened onto the tile so its black becomes the
 * tile's own tone (owner: coloured in light mode only).
 */
function CompanyTile({
  src,
  onWhite,
  className,
}: {
  src: string;
  onWhite?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'border-foreground/12 relative isolate block shrink-0 overflow-hidden border bg-white dark:bg-[oklch(0.215_0_0)]',
        className,
      )}
    >
      <Image
        src={src}
        alt=""
        width={120}
        height={120}
        className={cn(
          'size-full object-cover dark:mix-blend-screen dark:grayscale',
          onWhite ? 'dark:contrast-125 dark:invert' : 'dark:brightness-110',
        )}
      />
    </span>
  );
}

/**
 * One job. The whole row opens and closes the panel; the company link sits
 * above it. On phones the dates drop under the company, because three columns
 * do not fit beside the logo there.
 */
export function JobRow({ lead = false, ...job }: JobRowProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="group">
      <div
        className={cn(
          'relative flex items-start sm:items-center',
          lead
            ? 'gap-3.5 p-3.5 sm:gap-5 sm:px-[1.375rem] sm:py-3.5'
            : 'gap-3.5 py-[5px] sm:gap-[1.125rem]',
        )}
      >
        <CompanyTile
          src={job.logo}
          onWhite={job.logoOnWhite}
          className={
            lead
              ? 'size-12 rounded-[0.8125rem] max-sm:mt-1 sm:size-15 sm:rounded-2xl'
              : 'my-[5px] size-[38px] rounded-[0.625rem]'
          }
        />

        <div className="min-w-0 flex-1">
          {lead ? (
            <p className="type-note flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-400">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-emerald-500"
              />
              Now
            </p>
          ) : null}
          <h3 className={lead ? 'type-heading' : 'type-row'}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
              // The whole row is the button; the company link sits above it.
              className="cursor-pointer text-left after:absolute after:inset-0 after:content-['']"
            >
              {job.headline}
            </button>
          </h3>
          <p className="type-note text-muted-foreground mt-0.5 flex flex-wrap items-center max-sm:-mr-7">
            {job.website ? (
              <a
                href={job.website}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-brand relative z-10 inline-flex items-center gap-1 underline-offset-4 transition-colors after:absolute after:-inset-x-2 after:-top-1.5 after:-bottom-4 after:content-[''] hover:underline sm:after:-bottom-3"
              >
                {job.company}
                <LinkArrow />
                <span className="sr-only"> website, opens in a new tab</span>
              </a>
            ) : (
              <span>{job.company}</span>
            )}
            <span className="border-foreground/20 ml-2.5 border-l pl-2.5 leading-4 whitespace-nowrap">
              {job.place}
            </span>
          </p>
          <p className="type-note text-foreground/80 mt-0.5 sm:hidden">
            {job.dates}
          </p>
        </div>

        <p className="type-note text-foreground/80 whitespace-nowrap max-sm:hidden">
          {job.dates}
        </p>

        <RowToggleIcon
          open={open}
          className={cn(
            'relative',
            lead ? 'max-sm:mt-[1.6875rem]' : 'max-sm:mt-[3px]',
          )}
        />
      </div>

      <RowPanel id={panelId} open={open}>
        <div
          className={cn(
            'type-body sm:pr-[2.125rem]',
            lead
              ? 'pb-5 pl-[4.75rem] sm:pr-15 sm:pl-[6.375rem]'
              : 'pt-0.5 pb-3 pl-[3.25rem] sm:pl-[3.5rem]',
          )}
        >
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
      </RowPanel>
    </div>
  );
}
