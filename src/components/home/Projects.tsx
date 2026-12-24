import { projectCategories, projects } from '@/config/Projects';
import Link from 'next/link';

import { AnimateInView } from '../common/AnimateInView';
import {
  Section,
  SectionLabel,
  compactSection,
  sectionHeading,
} from '../common/Section';
import { ProjectRow } from './ProjectRow';

/**
 * Featured work, grouped by category. A hairline separated list rather than a
 * card grid: one slim line per project, opened for more (owner: the section
 * must not outweigh the others or make the scroll long). Groups and their order come from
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
    <Section id="projects" className={compactSection}>
      <SectionLabel index="03" label="Selected work" jp="作品" />
      <div className="flex items-baseline justify-between gap-4">
        <h2 className={sectionHeading}>Things I have built</h2>
        <Link
          href="/projects"
          aria-label={`See all ${projects.length} projects`}
          className="text-muted-foreground hover:text-foreground relative shrink-0 font-mono text-[13px] transition-colors after:absolute after:-inset-x-2 after:-inset-y-3"
        >
          all {projects.length} →
        </Link>
      </div>

      {groups.map((group) => (
        <div key={group.category} className="mt-7">
          <p
            aria-hidden="true"
            className="text-muted-foreground font-accent text-lg leading-none"
          >
            {group.category}
          </p>
          <ul className="mt-2.5" aria-label={group.category}>
            {group.items.map((project, index) => (
              <AnimateInView
                as="li"
                key={project.slug}
                style={{ ['--i' as string]: index }}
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
