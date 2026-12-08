import { cn } from '@/lib/utils';

import { ActionLink } from '../common/ActionLink';
import { Section, SectionLabel, gutterGrid } from '../common/Section';
import {
  ExperienceTimeline,
  timelineGrid,
} from '../experience/ExperienceTimeline';

/**
 * Experience on the home page is a timeline index, not a CV. Highlights and
 * tools live on the work page, which renders the same timeline opened up. The
 * label, heading and timeline are centred in the column as one block, so the
 * heading shares the timeline's left edge.
 */
export function Work() {
  return (
    <Section id="experience">
      {/* The heading, timeline and link are centred as one block in the
          column, as wide as the timeline's longest line, so the roles do not
          hug the left edge and leave the rest of the row empty, the margins
          match on both sides at every width, and the heading starts on the
          timeline's left edge. Sizes step down one notch on phones. */}
      <div className="mx-auto w-fit max-w-full">
        <SectionLabel index="02" label="Experience" jp="経歴" />
        <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
          Where I have worked
        </h2>

        <div className="mt-8">
          <ExperienceTimeline />
        </div>

        <div className={cn(gutterGrid, timelineGrid)}>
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
