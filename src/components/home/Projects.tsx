import { projectCategories, projects } from '@/config/Projects';

import { LinkArrow } from '../common/LinkArrow';
import { Section, SectionHeading, SectionLabel } from '../common/Section';
import { ProjectRow } from './ProjectRow';

/** Everything that is not listed here. */
const REPOSITORIES = 'https://github.com/tsvlgd?tab=repositories';

/**
 * The featured projects, in place, set like the contents of a book: each
 * category is a chapter with a hairline thread running down its entries. The
 * list ends in one link to everything else on GitHub. Chapters follow
 * `projectCategories`; entries follow the config's order.
 */
export function Projects() {
  return (
    <Section id="projects">
      <SectionLabel index="03" label="Selected work" jp="作品" />
      <SectionHeading>Things I have built</SectionHeading>

      <div className="mt-6 sm:mt-7">
        {projectCategories.map((name) => (
          <div key={name} className="chapter">
            <h3 className="type-chapter">{name}</h3>
            <ol className="thread">
              {projects
                .filter(
                  (project) => project.featured && project.category === name,
                )
                .map((project) => (
                  <ProjectRow key={project.slug} project={project} />
                ))}
            </ol>
          </div>
        ))}

        <a
          href={REPOSITORIES}
          target="_blank"
          rel="noopener noreferrer"
          className="chapter-end type-ui text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1 transition-colors"
        >
          More on GitHub
          <LinkArrow />
          <span className="sr-only">, opens in a new tab</span>
        </a>
      </div>
    </Section>
  );
}
