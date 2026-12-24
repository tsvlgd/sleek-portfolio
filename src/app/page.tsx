import { Divider } from '@/components/common/Divider';
import {
  Section,
  SectionLabel,
  compactSection,
  sectionHeading,
} from '@/components/common/Section';
import { About } from '@/components/home/About';
import { Contact } from '@/components/home/Contact';
import { GithubSection } from '@/components/home/GithubSection';
import { Hero } from '@/components/home/Hero';
import { Projects } from '@/components/home/Projects';
import { Stack } from '@/components/home/Stack';
import { Work } from '@/components/home/Work';
import { PersonJsonLd } from '@/components/seo/JsonLd';

export const revalidate = 3600;

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PersonJsonLd />
      <Hero />
      <Divider />
      <About />
      <Divider />
      <Work />
      <Divider />
      <Projects />
      <Divider />
      <Section id="stack" className={compactSection}>
        <SectionLabel index="04" label="Stack" jp="技術" />
        <h2 className={sectionHeading}>What I work with</h2>
        <div className="mt-5">
          <Stack />
        </div>
      </Section>
      <Divider />
      <GithubSection />
      <Divider />
      <Contact />
    </div>
  );
}
