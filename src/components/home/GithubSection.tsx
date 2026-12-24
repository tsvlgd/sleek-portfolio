import { Section, SectionLabel } from '../common/Section';
import { Contact } from './Contact';
import { GithubActivity } from './GithubActivity';

export function GithubSection() {
  return (
    <Section id="github">
      <SectionLabel index="05" label="GitHub" jp="記録" />
      <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
        Commit rhythm
      </h2>
      <div className="mt-6">
        <GithubActivity />
      </div>
    </Section>
  );
}

export { Contact };
