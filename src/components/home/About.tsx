import { about } from '@/config/About';
import { cn } from '@/lib/utils';

import { AnimateInView } from '../common/AnimateInView';
import { Section, SectionLabel, gutterGrid } from '../common/Section';
import { ScrollLitText } from './ScrollLitText';

/**
 * About is set as a pull quote with a hanging indent: the gutter stays empty,
 * so the sentence starts on the same edge as the name above it and the
 * company names below it.
 *
 * The first clause is in ink and the rest in the supporting tone, so the line
 * has one entry point instead of reading as an even grey block. Its words
 * light up as it nears the middle of the screen (ScrollLitText). From sm it
 * is 22px across the full text column, balanced into three lines (owner asked
 * for it a little larger and wider, still three lines).
 */
const [lead, ...rest] = about.description.split(', and ');
const tail = rest.length ? `, and ${rest.join(', and ')}` : '';

export function About() {
  return (
    <Section id="about">
      <SectionLabel index="01" label="About" jp="紹介" />
      {/* The label above is decorative mono text, not a heading. Without this
          the document outline jumps from the name straight to "Where I have
          worked", and crawlers and screen readers lose the About section. */}
      <h2 className="sr-only">About {about.name}</h2>
      <AnimateInView className={cn(gutterGrid, 'mt-5')}>
        <ScrollLitText
          lead={lead}
          tail={tail}
          className="col-span-2 max-w-xl text-lg leading-relaxed font-medium tracking-tight text-balance max-sm:text-center sm:col-span-1 sm:col-start-2 sm:max-w-none sm:text-[22px] sm:leading-[1.55]"
        />
      </AnimateInView>
    </Section>
  );
}
