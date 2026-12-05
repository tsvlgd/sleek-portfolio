import { experiences } from '@/config/Experience';
import { CSSProperties } from 'react';

import { ActionLink } from '../common/ActionLink';
import { AnimateInView } from '../common/AnimateInView';
import { Section, SectionLabel, gutterGrid } from '../common/Section';
import { ExperienceEntry } from '../experience/ExperienceEntry';

/**
 * Experience on the home page is an index, not a CV.
 *
 * Dates in the gutter, company and role in the text column. Bullets and tools
 * live on the work page, which uses the same entry at full detail.
 */
export function Work() {
  return (
    <Section id="experience">
      <SectionLabel index="02" label="Experience" jp="経歴" />
      <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
        Where I have worked
      </h2>

      <ul className="mt-6">
        {experiences.map((experience, index) => (
          <AnimateInView
            as="li"
            key={experience.company}
            className="spotlight border-border/70 relative border-t py-4"
            style={{ '--i': index } as CSSProperties}
          >
            {/* relative so the text paints after the spotlight overlay. */}
            <div className="relative">
              <ExperienceEntry experience={experience} />
            </div>
          </AnimateInView>
        ))}
      </ul>

      <div className={`${gutterGrid} border-border/70 border-t pt-5`}>
        <div className="col-span-2 sm:col-span-1 sm:col-start-2">
          <ActionLink href="/work-experience" variant="secondary">
            Show all work experiences
          </ActionLink>
        </div>
      </div>
    </Section>
  );
}
