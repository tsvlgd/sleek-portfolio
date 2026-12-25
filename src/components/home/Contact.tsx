import { Section, SectionHeading, SectionLabel } from '../common/Section';
import ContactForm from '../contact/ContactForm';

/**
 * Contact, done here instead of on a page of its own: one compact glass panel
 * that holds the form and the email address. The profiles are in the hero and
 * the footer, so they are not repeated between the two (owner).
 */
export function Contact() {
  return (
    <Section id="contact">
      <SectionLabel index="06" label="Contact" jp="連絡" />
      <SectionHeading>Open to AI engineering and product work.</SectionHeading>
      <p className="type-body text-muted-foreground mt-2 max-w-2xl text-balance">
        If you are building an agent, an AI product, or the backend that keeps
        it running,{' '}
        <span className="type-accent text-foreground leading-none">
          I would like to hear about it.
        </span>
      </p>

      <div className="glass glass-pane mt-5 overflow-hidden rounded-2xl">
        <ContactForm />
      </div>
    </Section>
  );
}
