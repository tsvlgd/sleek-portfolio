import { RESUME_ORIGIN, SITE_ORIGIN } from '@/config/Hosts';
import { projects } from '@/config/Projects';
import { isResumeHostRequest } from '@/lib/requestHost';
import type { MetadataRoute } from 'next';

/**
 * One sitemap per host, because a sitemap may only list URLs on the host that
 * serves it.
 *
 * Only canonical URLs are listed. `/resume` is left out of the main host on
 * purpose: its canonical is the resume subdomain, and listing a URL whose
 * canonical points elsewhere sends search engines a mixed signal.
 *
 * Home page anchors (`/#projects` and the rest) are not listed either. Search
 * engines drop everything after `#`, so those would all collapse into `/`.
 * Their content is indexed through `/` and the dedicated pages below, and
 * llms.txt links them directly for assistants.
 *
 * No `lastModified`: the build has no honest per page date, and a date that
 * changes on every deploy teaches crawlers to ignore it.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (await isResumeHostRequest()) {
    return [{ url: RESUME_ORIGIN, changeFrequency: 'monthly', priority: 1 }];
  }

  const caseStudies = projects
    .filter((project) => project.details)
    .map((project) => ({
      url: `${SITE_ORIGIN}/projects/${project.slug}`,
      changeFrequency: 'monthly' as const,
      priority: project.featured ? 0.8 : 0.6,
    }));

  return [
    { url: SITE_ORIGIN, changeFrequency: 'weekly', priority: 1 },
    {
      url: `${SITE_ORIGIN}/projects`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_ORIGIN}/work-experience`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    { url: `${SITE_ORIGIN}/contact`, changeFrequency: 'yearly', priority: 0.5 },
    ...caseStudies,
  ];
}
