import { ActionLink } from '../common/ActionLink';
import { Section, SectionLabel, gutterGrid } from '../common/Section';
import { ExperienceTimeline } from '../experience/ExperienceTimeline';

/**
 * Experience on the home page is a timeline index, not a CV. Highlights and
 * tools live on the work page, which renders the same timeline opened up.
 */
export function Work() {
  return (
    <Section id="experience">
      <SectionLabel index="02" label="Experience" jp="経歴" />
      <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
        Where I have worked
      </h2>

      <div className="mt-8">
        <ExperienceTimeline />
      </div>

      <div className={gutterGrid}>
        <div className="col-span-2 sm:col-span-1 sm:col-start-2">
          <ActionLink href="/work-experience" variant="secondary">
            Show all work experiences
          </ActionLink>
        </div>
      </div>
    </Section>
  );
}
