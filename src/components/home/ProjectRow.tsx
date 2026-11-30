import { Project } from '@/config/Projects';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

import { StatusLabel } from '../common/StatusLabel';

/**
 * A catalogue row, not a card.
 *
 * Server component: no event handlers, no client JS. The hover affordances are
 * CSS only, and the spotlight follows the pointer through a custom property so
 * the hover listener is attached once at the list level, not once per row.
 *
 * The title is the case study link. Before this the only route into a case
 * study was an arrow that appeared on hover, which meant touch visitors had no
 * discoverable way in.
 */
export function ProjectRow({ project }: { project: Project }) {
  return (
    <div className="spotlight group border-border/70 hover:border-border relative border-t transition-colors">
      <div className="relative flex flex-col gap-3 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            {project.details ? (
              <Link
                href={`/projects/${project.slug}`}
                className="hover:text-brand transition-colors"
              >
                <h3 className="font-semibold">{project.title}</h3>
              </Link>
            ) : (
              <h3 className="font-semibold">{project.title}</h3>
            )}
            <StatusLabel status={project.status} />
          </div>

          <p className="text-muted-foreground mt-1.5 text-[15px]">
            {project.tagline}
          </p>

          {project.highlight ? (
            <p className="text-muted-foreground/80 mt-2 font-mono text-xs">
              {project.highlight}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-muted-foreground/70 font-mono text-xs tabular-nums">
            {project.period}
          </span>
          <div className="text-muted-foreground flex items-center gap-3 font-mono text-[11px] tracking-[0.08em] uppercase">
            {project.github ? (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-brand underline-offset-4 transition-colors hover:underline"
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
                className="hover:text-brand underline-offset-4 transition-colors hover:underline"
                aria-label={`${project.title}, live`}
              >
                Live
              </a>
            ) : null}
            {project.details ? (
              <Link
                href={`/projects/${project.slug}`}
                aria-label={`Read the ${project.title} case study`}
                className="hover:text-brand text-muted-foreground/70 transition-colors"
              >
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      {/*
        The stack stays visible on touch, where there is no hover to reveal it,
        and collapses on a fine pointer. Six visible chips per row turned the
        catalogue into a wall of grey pills, and the tags are the least
        interesting thing about any of these projects. The grid rows trick
        animates to auto height with no JS measurement, so the chips push the
        row open rather than overlaying it.
      */}
      <div className="relative grid grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:grid-rows-[1fr] group-hover:grid-rows-[1fr] [@media(hover:hover)]:grid-rows-[0fr]">
        <div className="overflow-hidden">
          <div className="flex flex-wrap gap-1.5 pt-1 pb-4 sm:pt-3.5 sm:pb-0">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="border-border/70 text-muted-foreground rounded-full border px-2 py-0.5 font-mono text-[11px]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
