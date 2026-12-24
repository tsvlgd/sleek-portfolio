import { heroConfig } from '@/config/Hero';
import { ArrowUpRight, Mail } from 'lucide-react';

import { ActionLink } from '../common/ActionLink';
import { Section, SectionLabel } from '../common/Section';

export function Contact() {
  return (
    <Section id="contact">
      <SectionLabel index="06" label="Contact" jp="連絡" />
      <h2 className="mt-4 max-w-lg text-xl leading-snug font-semibold tracking-tight sm:text-2xl">
        Open to AI engineering and product work.
      </h2>
      {/* The same tones and accent as About: grey sentence, one phrase in the
          thin italic, in ink. */}
      <p className="text-foreground/75 mt-3 max-w-xl text-base leading-relaxed text-pretty lg:text-[17px]">
        If you are building an agent, an AI product, or the backend that keeps
        it running,{' '}
        <span className="font-accent text-foreground text-[1.24em] leading-none">
          I would like to hear about it.
        </span>
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ActionLink
          href="/contact"
          icon={<ArrowUpRight className="size-3.5" aria-hidden="true" />}
        >
          Start a conversation
        </ActionLink>
        <ActionLink
          href={`mailto:${heroConfig.email}`}
          variant="secondary"
          external
          icon={<Mail className="size-3.5" aria-hidden="true" />}
        >
          {heroConfig.email}
        </ActionLink>
      </div>
    </Section>
  );
}
