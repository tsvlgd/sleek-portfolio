import { RESUME_ORIGIN, SITE_ORIGIN } from '@/config/Hosts';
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
 * Their content is indexed through `/`, and llms.txt links them directly for
 * assistants.
 *
 * No `lastModified`: the build has no honest per page date, and a date that
 * changes on every deploy teaches crawlers to ignore it.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (await isResumeHostRequest()) {
    return [{ url: RESUME_ORIGIN, changeFrequency: 'monthly', priority: 1 }];
  }

  return [{ url: SITE_ORIGIN, changeFrequency: 'weekly', priority: 1 }];
}
