import { experiences } from '@/config/Experience';
import Link from 'next/link';

import { AnimateInView } from '../common/AnimateInView';
import {
  Section,
  SectionLabel,
  compactSection,
  sectionHeading,
} from '../common/Section';
import { JobRow } from './JobRow';

/** "Chicago, Illinois, United States (Remote)" reads "Chicago (Remote)". */
function shortPlace(place: string) {
  const city = place.split(',')[0];
  return place.endsWith('(Remote)') ? `${city} (Remote)` : city;
}

/** Counts both end months, as LinkedIn does: Jul to Oct is 4 months. */
function duration(from: string, to: string) {
  const month = (date: string) => {
    const [name, year] = date.split(' ');
    return (
      Number(year) * 12 +
      'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(name) / 3
    );
  };
  const months = month(to) - month(from) + 1;
  return months === 1 ? '1 month' : `${months} months`;
}

/**
 * Experience on the home page, kept casual: what the work was, how long it
 * lasted, and the company and city under it; a press opens the rest. Exact titles, dates, highlights
 * and tools are on the work page, one link away. A thin rail joins the dots,
 * which sit on the same line as the project rows' dots.
 */
export function Work() {
  return (
    <Section id="experience" className={compactSection}>
      <SectionLabel index="02" label="Experience" jp="経歴" />
      <div className="flex items-baseline justify-between gap-4">
        <h2 className={sectionHeading}>Where I have worked</h2>
        <Link
          href="/work-experience"
          aria-label="Show all work experiences"
          className="text-muted-foreground hover:text-foreground relative shrink-0 font-mono text-[13px] transition-colors after:absolute after:-inset-x-2 after:-inset-y-3"
        >
          all details →
        </Link>
      </div>

      <ol className="group/list mt-6">
        {experiences.map((job, i) => (
          <AnimateInView as="li" key={job.company}>
            <JobRow
              headline={job.headline}
              company={job.company}
              place={shortPlace(job.location)}
              length={
                job.isCurrent ? 'current' : duration(job.startDate, job.endDate)
              }
              logo={job.logo}
              isCurrent={job.isCurrent}
              isLast={i === experiences.length - 1}
              doing={job.doing}
              highlights={job.highlights}
            />
          </AnimateInView>
        ))}
      </ol>
    </Section>
  );
}
