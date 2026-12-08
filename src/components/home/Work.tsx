import { ActionLink } from '../common/ActionLink';
import { Section, SectionLabel } from '../common/Section';
import { ExperienceTimeline } from '../experience/ExperienceTimeline';

/**
 * Experience on the home page is a timeline index, not a CV. Highlights and
 * tools live on the work page, which renders the same timeline opened up. The
 * label, heading and dates sit on the page's left edge; from sm the timeline
 * takes at most 60% of the column, with the rail midway between dates and
 * roles.
 */
export function Work() {
  return (
    <Section id="experience">
      {/* The heading and the dates start on the page's left edge. From sm the
          timeline and its link take at most 60% of the column (owner: the
          section should not span the full width), set 2rem in from the
          heading's edge (owner: a little to the right), the link centred under
          the timeline. Sizes step down one notch on phones. */}
      <div>
        <SectionLabel index="02" label="Experience" jp="経歴" />
        <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
          Where I have worked
        </h2>

        <div className="mt-8 ml-2 sm:ml-8 sm:max-w-[60%]">
          <ExperienceTimeline />

          <div className="flex justify-center">
            <ActionLink href="/work-experience" variant="secondary">
              Show all work experiences
            </ActionLink>
          </div>
        </div>
      </div>
    </Section>
  );
}
