import { cn } from '@/lib/utils';

import { ActionLink } from '../common/ActionLink';
import { Section, SectionLabel, gutterGrid } from '../common/Section';
import { ExperienceTimeline } from '../experience/ExperienceTimeline';

/**
 * Experience on the home page is a timeline index, not a CV. Highlights and
 * tools live on the work page, which renders the same timeline opened up. The
 * label and heading stay on the page's left edge; the timeline below is
 * centred in the column.
 */
export function Work() {
  return (
    <Section id="experience">
      <SectionLabel index="02" label="Experience" jp="経歴" />
      <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
        Where I have worked
      </h2>

      {/* The timeline and its link are centred as one block in the column,
          as wide as its longest line, so the roles do not hug the left edge
          and leave the rest of the row empty, and the margins match on both
          sides at every width. Sizes step down one notch on phones. */}
      <div className="mx-auto mt-8 w-fit max-w-full">
        <ExperienceTimeline />

        <div
          className={cn(gutterGrid, 'max-sm:grid-cols-[5.5rem_minmax(0,1fr)]')}
        >
          <div className="col-span-2 sm:col-span-1 sm:col-start-2">
            <ActionLink href="/work-experience" variant="secondary">
              Show all work experiences
            </ActionLink>
          </div>
        </div>
      </div>
    </Section>
  );
}
