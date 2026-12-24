import { about } from '@/config/About';

import { AnimateInView } from '../common/AnimateInView';
import { Section, SectionLabel } from '../common/Section';
import { AgentChat } from './AgentChat';
import { ScrollLitText } from './ScrollLitText';

/**
 * About is one line about the person beside the agents they work with (owner,
 * 2026-12-24). The line starts on the page's left edge in the regular weight,
 * a step under the hero's line, so it reads as a sentence rather than a second
 * headline. The first sentence is in ink and the second in the supporting
 * tone; its words light up as it nears the middle of the screen.
 *
 * From sm the gap under the label equals the gap above the next rule, so the
 * line sits in the middle of its space (owner). On phones the line is centred
 * and the agents sit under it.
 */
export function About() {
  return (
    <Section id="about" className="pb-7 sm:pb-7">
      <SectionLabel index="01" label="About" jp="紹介" />
      {/* The label above is decorative mono text, not a heading. Without this
          the document outline jumps from the name straight to "Where I have
          worked", and crawlers and screen readers lose the About section. */}
      <h2 className="sr-only">About {about.name}</h2>
      <AnimateInView className="mt-6 grid items-center gap-x-10 gap-y-7 sm:mt-7 sm:grid-cols-[minmax(0,1fr)_20.5rem]">
        <ScrollLitText
          lead={about.lead}
          tail={` ${about.rest}`}
          accents={about.accents}
          className="text-[17px] leading-relaxed tracking-tight max-sm:text-center max-sm:text-balance sm:text-[21px] sm:leading-[1.5]"
        />
        <AgentChat className="max-sm:mx-auto" />
      </AnimateInView>
    </Section>
  );
}
