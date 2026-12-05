import { experiences } from '@/config/Experience';
import Image from 'next/image';
import { CSSProperties } from 'react';

import { ActionLink } from '../common/ActionLink';
import { AnimateInView } from '../common/AnimateInView';
import { Section, SectionLabel } from '../common/Section';
import { StatusLabel } from '../common/StatusLabel';

/**
 * Experience on the home page is an index, not a CV.
 *
 * Company, role, and where and when, with the detail living on the work page.
 * Bullets and tech chips stay there, because repeating them here makes the home
 * page a wall of text that nobody scrolls to the end of.
 */
export function Work() {
  return (
    <Section id="experience">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <SectionLabel index="02" label="Experience" jp="経歴" />
          <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
            Where I have worked
          </h2>
        </div>
      </div>

      <ul className="mt-6">
        {experiences.map((experience, index) => (
          <AnimateInView
            as="li"
            key={experience.company}
            className="stagger spotlight group border-border/70 relative border-t py-5"
            style={{ '--i': index } as CSSProperties}
          >
            {/* relative so the text paints after the spotlight overlay, which is what keeps
                the light behind the content rather than over it. */}
            <div className="relative flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  {experience.logo ? (
                    <Image
                      src={experience.logo}
                      alt=""
                      aria-hidden="true"
                      width={36}
                      height={36}
                      className="border-border bg-background size-9 shrink-0 rounded-md border object-contain p-1.5 transition-transform duration-200 ease-out group-focus-within:scale-110 group-focus-within:-rotate-3 group-hover:scale-110 group-hover:-rotate-3"
                    />
                  ) : null}
                  <h3 className="font-semibold">{experience.company}</h3>
                  {experience.isCurrent ? (
                    <StatusLabel status="current" />
                  ) : null}
                </div>
                <p className="text-muted-foreground mt-0.5 text-sm">
                  {experience.position}
                </p>
              </div>

              <p className="text-muted-foreground mt-1 shrink-0 text-sm sm:mt-0 sm:text-right">
                <span className="block tabular-nums">
                  {experience.startDate} to {experience.endDate}
                </span>
                <span className="text-muted-foreground/70 block">
                  {experience.location}
                </span>
              </p>
            </div>
          </AnimateInView>
        ))}
      </ul>

      <div className="mt-6">
        <ActionLink href="/work-experience" variant="secondary">
          Show all work experiences
        </ActionLink>
      </div>
    </Section>
  );
}
