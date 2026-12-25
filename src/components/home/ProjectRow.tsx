'use client';

import { Project } from '@/config/Projects';
import { useId, useState } from 'react';

import { LinkArrow } from '../common/LinkArrow';
import { RowPanel, RowToggleIcon } from '../common/RowPanel';
import { PanelWire } from './PanelWire';

/**
 * One entry on the thread: the title, a faint leader to the plus, and what it
 * is beneath. Pressing the title or its line opens the page behind it,
 * and a wire draws from the thread to each part of that page.
 *
 * It opens on a press, not on hover: entries that grow under a moving pointer
 * push the next one away from it.
 */
export function ProjectRow({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  // A project can have a website without being a running deployment.
  const isLive = project.status === 'live';
  const links = [
    project.live && {
      label: isLive ? 'Open it live' : 'Visit the website',
      href: project.live,
    },
    project.github && { label: 'Read the code', href: project.github },
  ].filter((link) => !!link);

  return (
    <li data-open={open || undefined} className="group">
      <div className="relative">
        <div className="flex h-7 items-center gap-3">
          <h4 className="type-entry shrink-0">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
              // The title, the leader and the line beneath are one button.
              className="cursor-pointer text-left after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']"
            >
              {project.title}
            </button>
          </h4>
          {isLive ? (
            <span className="type-accent shrink-0 text-emerald-700 dark:text-emerald-400">
              Live
            </span>
          ) : null}
          <span aria-hidden="true" className="thread-leader" />
          <RowToggleIcon open={open} />
        </div>
        <p className="type-body text-muted-foreground group-hover:text-foreground/85 transition-colors">
          {project.tagline}
        </p>
      </div>

      <RowPanel id={panelId} open={open}>
        <div className="pt-2.5 pb-1.5 sm:pr-8">
          {project.highlight ? (
            <p data-part="" className="type-quote">
              {project.highlight}.
            </p>
          ) : null}
          <p data-part="" className="type-note text-muted-foreground mt-1.5">
            <span className="sr-only">Built with </span>
            {project.stack.join(', ')}
          </p>
          <p
            data-part="row"
            className="type-ui mt-1 flex flex-wrap items-center gap-x-5 sm:mt-0.5"
          >
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-brand group/link inline-flex min-h-11 items-center gap-1 transition-colors sm:min-h-9"
              >
                <span className="border-foreground/25 group-hover/link:border-brand border-b pb-px transition-colors">
                  {link.label}
                </span>
                <LinkArrow />
                <span className="sr-only">
                  , {project.title}, opens in a new tab
                </span>
              </a>
            ))}
            <span className="text-muted-foreground inline-flex min-h-9 items-center font-normal tabular-nums">
              {project.period}
            </span>
          </p>
        </div>
      </RowPanel>
      <PanelWire open={open} />
    </li>
  );
}
