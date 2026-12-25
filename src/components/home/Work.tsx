import { Experience, experiences } from '@/config/Experience';

import { AnimateInView } from '../common/AnimateInView';
import { Section, SectionHeading, SectionLabel } from '../common/Section';
import { JobRow } from './JobRow';

/** "Chicago, Illinois, United States (Remote)" reads "Chicago (Remote)". */
function shortPlace(place: string) {
  const city = place.split(',')[0];
  return place.endsWith('(Remote)') ? `${city} (Remote)` : city;
}

const rowProps = (job: Experience) => ({
  headline: job.headline,
  company: job.company,
  website: job.website,
  place: shortPlace(job.location),
  dates: job.isCurrent
    ? `since ${job.startDate}`
    : `${job.startDate} to ${job.endDate}`,
  logo: job.logo,
  logoOnWhite: job.logoOnWhite,
  doing: job.doing,
  highlights: job.highlights,
});

/**
 * Experience: the job held now on its own glass panel, then the earlier ones as
 * a smaller list whose logos are joined by one line. A press on either opens
 * what got done. With no current job the list simply stands alone.
 */
export function Work() {
  const now = experiences.filter((job) => job.isCurrent);
  const earlier = experiences.filter((job) => !job.isCurrent);

  return (
    <Section id="experience">
      <SectionLabel index="02" label="Experience" jp="経歴" />
      <SectionHeading>Where I have worked</SectionHeading>

      {now.map((job) => (
        <AnimateInView key={job.company} className="mt-5">
          <div className="glass glass-pane overflow-hidden rounded-2xl">
            <JobRow {...rowProps(job)} lead />
          </div>
        </AnimateInView>
      ))}

      {now.length && earlier.length ? (
        <p className="type-accent text-muted-foreground mt-4">Before that</p>
      ) : null}

      <ol
        className={
          now.length ? 'mt-0.5 px-[0.9375rem] sm:px-[1.4375rem]' : 'mt-4'
        }
        aria-label={now.length ? 'Earlier jobs' : undefined}
      >
        {earlier.map((job) => (
          <AnimateInView
            as="li"
            key={job.company}
            // The line runs from under this logo to the top of the next, so it
            // grows with the row when it opens.
            className="not-last:after:bg-foreground/20 relative not-last:after:absolute not-last:after:top-[48px] not-last:after:-bottom-2.5 not-last:after:left-[18px] not-last:after:w-px"
          >
            <JobRow {...rowProps(job)} />
          </AnimateInView>
        ))}
      </ol>
    </Section>
  );
}
