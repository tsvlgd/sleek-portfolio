import { projects } from '@/config/Projects';
import {
  ogContentType,
  ogSize,
  renderPersonCard,
  renderShareCard,
} from '@/lib/og';
import { getProjectCaseStudyBySlug } from '@/lib/project';

export const alt = 'Case study';
export const size = ogSize;
export const contentType = ogContentType;

/** Same slugs as the page, so every card is rendered at build time. */
export function generateStaticParams() {
  return projects
    .filter((project) => project.details)
    .map((project) => ({ slug: project.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getProjectCaseStudyBySlug(slug);
  const project = projects.find((p) => p.slug === slug);
  if (!study || !project) return renderPersonCard();

  return renderShareCard({
    eyebrow: 'Case study',
    title: study.frontmatter.title,
    subtitle: study.frontmatter.tagline ?? project.tagline,
  });
}
