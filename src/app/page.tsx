import { Divider } from '@/components/common/Divider';
import { Section, SectionLabel } from '@/components/common/Section';
import { About } from '@/components/home/About';
import { Contact } from '@/components/home/Contact';
import { GithubSection } from '@/components/home/GithubSection';
import { Hero } from '@/components/home/Hero';
import { Projects } from '@/components/home/Projects';
import { Stack } from '@/components/home/Stack';
import { Work } from '@/components/home/Work';

export const revalidate = 3600;

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Hero />
      <Divider />
      <About />
      <Divider />
      <div id="experience">
        <Work />
      </div>
      <Divider />
      <div id="projects">
        <Projects />
      </div>
      <Divider />
      <div id="stack">
        <Section id="stack">
          <SectionLabel index="04" label="Stack" jp="技術" />
          <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
            What I work with
          </h2>
          <div className="mt-6">
            <Stack />
          </div>
        </Section>
      </div>
      <Divider />
      <div id="github">
        <GithubSection />
      </div>
      <Divider />
      <div id="contact">
        <Contact />
      </div>
    </div>
  );
}
