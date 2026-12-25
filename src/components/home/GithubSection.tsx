import { Section, SectionHeading, SectionLabel } from '../common/Section';
import { GithubActivity } from './GithubActivity';

export function GithubSection() {
  return (
    <Section id="github">
      <SectionLabel index="05" label="GitHub" jp="記録" />
      <SectionHeading>Commit rhythm</SectionHeading>
      <div className="mt-2">
        <GithubActivity />
      </div>
    </Section>
  );
}
