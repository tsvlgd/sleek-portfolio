import { ActionLink } from '@/components/common/ActionLink';
import { AnimateInView } from '@/components/common/AnimateInView';
import { SectionLabel, gutterGrid } from '@/components/common/Section';
import { ExperienceEntry } from '@/components/experience/ExperienceEntry';
import { education, experiences } from '@/config/Experience';
import { generateMetadata as getMetadata } from '@/config/Meta';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  ...getMetadata('/work-experience'),
};

/**
 * The work page is the home Experience index at full detail: the same gutter,
 * the same entry, with bullets and tools opened up. Hairlines separate roles;
 * nothing is boxed.
 */
export default function WorkExperiencePage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-7 pb-16 sm:pt-11 sm:pb-20">
      <h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
        Work
      </h1>
      <p className="text-muted-foreground mt-3 max-w-xl text-[15px] leading-7">
        AI engineering and product work across agent systems, intelligence
        platforms and backend services. Bullets are the actual work, not a
        summary of it.
      </p>

      <div className="mt-10">
        <SectionLabel label="Experience" />
        <ol className="mt-4">
          {experiences.map((experience) => (
            <AnimateInView
              as="li"
              key={experience.company}
              className="border-border/70 border-t py-6"
            >
              <ExperienceEntry experience={experience} detailed as="h2" />
            </AnimateInView>
          ))}
        </ol>
      </div>

      <section className="mt-6">
        <SectionLabel label="Education" />
        <ul className="mt-4">
          {education.map((item) => {
            const [start, end] = item.period.split(' to ');
            return (
              <li
                key={item.school}
                className={`${gutterGrid} border-border/70 gap-y-1.5 border-t py-6`}
              >
                <p className="text-muted-foreground col-span-2 font-mono text-[11px] leading-5 tabular-nums sm:col-span-1 sm:pt-0.5">
                  <span className="text-foreground/80">{start}</span>{' '}
                  <span className="sm:block">to {end}</span>
                </p>
                <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
                  <h2 className="text-foreground text-[15px] leading-6 font-semibold">
                    {item.degree}
                  </h2>
                  <p className="text-muted-foreground mt-0.5 text-sm leading-6">
                    {item.school}
                    <span aria-hidden="true" className="text-border mx-1.5">
                      /
                    </span>
                    {item.location}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <div className={`${gutterGrid} border-border border-t pt-6`}>
        <div className="col-span-2 sm:col-span-1 sm:col-start-2">
          <ActionLink href="/resume" variant="secondary">
            Read the one page resume
          </ActionLink>
        </div>
      </div>
    </div>
  );
}
