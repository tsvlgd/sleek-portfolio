import { about, roleSummary } from '@/config/About';
import { education } from '@/config/Experience';
import { heroConfig, heroEmail, socialLinks } from '@/config/Hero';
import { RESUME_ORIGIN, SITE_ORIGIN } from '@/config/Hosts';
import { siteConfig } from '@/config/Meta';

/**
 * schema.org data for search engines and assistants: who the person is, which
 * profiles are theirs, and what the site is. Rendered as a script tag so it is
 * in the initial HTML; nothing here is visible on the page.
 */
function JsonLdScript({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Escape `<` so a value can never close the script tag early.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}

const personId = `${SITE_ORIGIN}/#person`;

export function PersonJsonLd() {
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Person',
            '@id': personId,
            name: about.name,
            jobTitle: heroConfig.title,
            description: `${roleSummary} ${about.description}`,
            url: SITE_ORIGIN,
            image: `${SITE_ORIGIN}${heroConfig.avatar}`,
            email: `mailto:${heroEmail}`,
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'New Delhi',
              addressCountry: 'IN',
            },
            sameAs: [
              ...socialLinks
                .map((link) => link.href)
                .filter((href) => href.startsWith('http')),
              RESUME_ORIGIN,
            ],
            alumniOf: education.map((entry) => ({
              '@type': 'CollegeOrUniversity',
              name: entry.school,
            })),
            knowsAbout: siteConfig.keywords.filter(
              (k) => k !== about.name && k !== 'portfolio',
            ),
          },
          {
            '@type': 'WebSite',
            '@id': `${SITE_ORIGIN}/#website`,
            url: SITE_ORIGIN,
            name: siteConfig.title,
            description: siteConfig.description,
            inLanguage: 'en',
            publisher: { '@id': personId },
          },
        ],
      }}
    />
  );
}

export function CaseStudyJsonLd({
  slug,
  title,
  description,
  github,
  live,
}: {
  slug: string;
  title: string;
  description: string;
  github?: string;
  live?: string;
}) {
  const url = `${SITE_ORIGIN}/projects/${slug}`;
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CreativeWork',
            '@id': `${url}#work`,
            name: title,
            description,
            url,
            author: { '@type': 'Person', '@id': personId, name: about.name },
            ...(github || live
              ? { sameAs: [github, live].filter(Boolean) }
              : {}),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: SITE_ORIGIN,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Projects',
                item: `${SITE_ORIGIN}/projects`,
              },
              { '@type': 'ListItem', position: 3, name: title, item: url },
            ],
          },
        ],
      }}
    />
  );
}
