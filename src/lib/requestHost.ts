import { RESUME_HOST } from '@/config/Hosts';
import { headers } from 'next/headers';

/**
 * Server side counterpart of `useResumeHost`: is this request for the resume
 * host? Reads the raw Host header for the same reason the middleware does,
 * which is that it is the value that actually differs between the two hosts.
 *
 * Calling `headers()` makes the caller render per request. That is the point
 * for robots.txt and sitemap.xml, which must say different things on each host
 * and would otherwise be built once and served to both.
 */
export async function isResumeHostRequest(): Promise<boolean> {
  const host = (await headers()).get('host') ?? '';
  return host.split(':')[0].toLowerCase() === RESUME_HOST;
}
