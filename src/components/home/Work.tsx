import { ActionLink } from '../common/ActionLink';
import { Section, SectionLabel } from '../common/Section';
import { ExperienceTimeline } from '../experience/ExperienceTimeline';

/**
 * Experience on the home page is a timeline index, not a CV. Highlights and
 * tools live on the work page, which renders the same timeline opened up. The
 * label, heading and dates sit on the page's left edge; from sm the timeline
 * splits the column in half around a centred rail.
 */
export function Work() {
  return (
    <Section id="experience">
      {/* The heading and the dates start on the page's left edge; from sm the
          timeline splits the column in half, the rail on the centre line and
          the roles in the right half, and the link sits centred under it.
          Sizes step down one notch on phones. */}
      <div>
        <SectionLabel index="02" label="Experience" jp="経歴" />
        <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
          Where I have worked
        </h2>

        <div className="mt-8">
          <ExperienceTimeline />
        </div>

        <div className="flex justify-center">
          <ActionLink href="/work-experience" variant="secondary">
            Show all work experiences
          </ActionLink>
        </div>
      </div>
    </Section>
  );
}
