import { about } from '@/config/About';

import { Section, SectionLabel } from '../common/Section';

/**
 * One line, no definition of the role and no tech stack. The stack section
 * covers the tools; this only says what he is.
 */
export function About() {
  return (
    <Section id="about">
      <SectionLabel index="01" label="About" jp="紹介" />
      {/* The label above is decorative mono text, not a heading. Without this
          the document outline jumps from the name straight to "Where I have
          worked", and crawlers and screen readers lose the About section. */}
      <h2 className="sr-only">About {about.name}</h2>
      <p className="text-foreground mt-4 max-w-xl text-base leading-relaxed text-balance sm:text-lg sm:leading-relaxed">
        {about.description}
      </p>
    </Section>
  );
}
