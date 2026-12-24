'use client';

import { Project } from '@/config/Projects';
import { cn } from '@/lib/utils';
import { ArrowUpRight, Plus } from 'lucide-react';
import Link from 'next/link';
import { useId, useState } from 'react';

import { StatusLabel } from '../common/StatusLabel';

/** Above the row's own click area, with a thumb sized target. */
const linkStyle =
  "hover:text-brand relative z-10 transition-colors after:absolute after:-inset-x-1.5 after:-inset-y-3 after:content-['']";

/**
 * A project as one slim line: status dot, name, what it is, and its links in
 * fixed slots, so Code sits under Code down the whole list. On phones the links
 * wait inside the panel, and the closed line is name, tagline and plus. Pressing anywhere
 * else on the line opens the detail line, the tools and the case study.
 *
 * It opens on a press, not on hover: rows that grow under a moving pointer
 * push the next row away from it. The panel stays in the document while
 * closed, so search engines read it, and `inert` keeps the keyboard out.
 */
export function ProjectRow({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="spotlight group border-border/70 hover:border-border relative border-t transition-colors">
      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-2.5 sm:grid-cols-[11.75rem_minmax(0,1fr)_auto] sm:py-3">
        <h3 className="flex min-w-0 items-center gap-2.5 text-[15px] leading-6 font-medium tracking-tight">
          <StatusLabel status={project.status} dotOnly />
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
            // The whole line is the button; the links sit above it.
            className="cursor-pointer text-left after:absolute after:inset-0 after:content-['']"
          >
            {project.title}
          </button>
        </h3>

        <p className="text-muted-foreground group-hover:text-foreground/80 text-sm leading-snug text-pretty transition-colors max-sm:col-span-2 max-sm:row-start-2 max-sm:pl-4">
          {project.tagline}
        </p>

        <div className="text-foreground/75 items-center justify-items-end gap-x-3 font-mono text-[13px] max-sm:col-start-2 max-sm:row-start-1 sm:grid sm:grid-cols-[2rem_2rem_1rem_1rem]">
          {project.github ? (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(linkStyle, 'col-start-1 row-start-1 max-sm:hidden')}
              aria-label={`${project.title} source code`}
            >
              Code
            </a>
          ) : null}
          {project.live ? (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(linkStyle, 'col-start-2 row-start-1 max-sm:hidden')}
              aria-label={`${project.title}, live`}
            >
              Live
            </a>
          ) : null}
          {project.details ? (
            <Link
              href={`/projects/${project.slug}`}
              className={cn(linkStyle, 'col-start-3 row-start-1 max-sm:hidden')}
              aria-label={`Read the ${project.title} case study`}
            >
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          ) : null}
          <Plus
            aria-hidden="true"
            className={cn(
              'text-muted-foreground group-hover:text-foreground col-start-4 row-start-1 size-4 transition-[rotate,color] duration-300 ease-out',
              open && 'text-foreground rotate-45',
            )}
          />
        </div>
      </div>

      <div
        id={panelId}
        inert={!open}
        className={cn(
          'relative grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <div className="pt-0.5 pb-4 pl-4 sm:pl-[12.75rem]">
            {project.highlight ? (
              <p className="text-foreground/75 text-sm leading-snug">
                {project.highlight}
              </p>
            ) : null}
            <ul aria-label="Tools" className="mt-2.5 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="border-border bg-background text-foreground/80 rounded-full border px-2.5 py-0.5 text-[13px] leading-[1.45]"
                >
                  {tech}
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[13px]">
              <StatusLabel status={project.status} />
              {project.period}
              {/* On phones the links live here, so the closed rows stay even. */}
              {project.github ? (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground hover:text-brand relative transition-colors after:absolute after:-inset-x-2 after:-inset-y-3 sm:hidden"
                  aria-label={`${project.title} source code`}
                >
                  Code
                </a>
              ) : null}
              {project.live ? (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground hover:text-brand relative transition-colors after:absolute after:-inset-x-2 after:-inset-y-3 sm:hidden"
                  aria-label={`${project.title}, live`}
                >
                  Live
                </a>
              ) : null}
              {project.details ? (
                <Link
                  href={`/projects/${project.slug}`}
                  className="text-foreground hover:text-brand inline-flex items-center gap-1 transition-colors"
                >
                  Read the case study
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : null}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
