import { RESUME_ORIGIN, SITE_ORIGIN } from '@/config/Hosts';
import { isResumeHostRequest } from '@/lib/requestHost';
import type { MetadataRoute } from 'next';

/**
 * AI crawlers named on purpose. The wildcard rule already lets them in, but a
 * crawler that finds its own name follows that group and ignores the wildcard,
 * so naming them is an explicit yes rather than an accident of the default.
 * Training crawlers and the ones that fetch a page live for an answer are both
 * listed: being quotable by assistants is the goal.
 */
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = (await isResumeHostRequest()) ? RESUME_ORIGIN : SITE_ORIGIN;

  return {
    rules: [
      // The contact endpoint is a POST only form handler, nothing to index.
      { userAgent: '*', allow: '/', disallow: '/api/' },
      { userAgent: AI_CRAWLERS, allow: '/', disallow: '/api/' },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
