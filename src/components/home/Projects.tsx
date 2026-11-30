import { projectCategories, projects } from '@/config/Projects';
import Link from 'next/link';

import { AnimateInView } from '../common/AnimateInView';
import { Section, SectionLabel } from '../common/Section';
import { ProjectRow } from './ProjectRow';

/**
 * Featured work, grouped by category. A hairline separated row list rather
 * than a card grid: it reads as an index, stays light, and each row carries
 * mono metadata without shouting. Groups and their order come from
 * `projectCategories`; rows inside a group follow the array order in the
 * config.
 */
export function Projects() {
  const groups = projectCategories
    .map((category) => ({
      category,
      items: projects.filter(
        (project) => project.featured && project.category === category,
      ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <Section id="projects">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <SectionLabel index="03" label="Selected work" jp="作品" />
          <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
            Things I have built
          </h2>
        </div>
        <Link
          href="/projects"
          className="text-muted-foreground hover:text-foreground shrink-0 font-mono text-xs transition-colors"
        >
          all {projects.length} →
        </Link>
      </div>

      {groups.map((group) => (
        <div key={group.category} className="mt-8">
          <p
            aria-hidden="true"
            className="text-muted-foreground font-mono text-[11px] tracking-[0.14em] uppercase"
          >
            {group.category}
          </p>
          <ul className="mt-3" aria-label={group.category}>
            {group.items.map((project, index) => (
              <AnimateInView
                as="li"
                key={project.slug}
                className="stagger"
                style={{ ['--i' as string]: index }}
                rootMargin="0px 0px -10% 0px"
              >
                <ProjectRow project={project} />
              </AnimateInView>
            ))}
          </ul>
        </div>
      ))}
    </Section>
  );
}
