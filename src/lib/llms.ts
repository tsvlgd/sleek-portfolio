import { about, roleSummary } from '@/config/About';
import { contactConfig } from '@/config/Contact';
import { education, experiences } from '@/config/Experience';
import { heroConfig, heroEmail, socialLinks } from '@/config/Hero';
import { RESUME_ORIGIN, SITE_ORIGIN } from '@/config/Hosts';
import { type Project, projectHref, projects } from '@/config/Projects';
import { projectNotes } from '@/data/projectNotes';

/**
 * llms.txt and llms-full.txt, built from the same config the pages render.
 *
 * Generated rather than hand written so they cannot drift: a project added to
 * `Projects.tsx` or a role added to `Experience.tsx` shows up here on the next
 * build, and a claim removed from the site disappears from here too.
 *
 * Format follows llmstxt.org: an H1, a blockquote summary, then H2 sections of
 * markdown links with a short note each. The full variant inlines everything,
 * project notes included, so an assistant can answer from one fetch.
 */

const STATUS_LABEL: Record<Project['status'], string> = {
  live: 'Live',
  active: 'Active',
  building: 'In progress',
  wip: 'In progress',
};

/** Absolute, because a text file has no origin to resolve a path against. */
const projectUrl = (project: Project) =>
  new URL(projectHref(project), SITE_ORIGIN).href;

function projectLine(project: Project): string {
  const links = [
    project.live ? `live: ${project.live}` : null,
    project.github ? `code: ${project.github}` : null,
  ]
    .filter(Boolean)
    .join(', ');

  return `- [${project.title}](${projectUrl(project)}): ${project.tagline}. ${project.description} (${STATUS_LABEL[project.status]}${links ? `; ${links}` : ''})`;
}

function header(): string {
  return [
    `# ${about.name}`,
    '',
    `> ${roleSummary} ${heroConfig.statement}.`,
    '',
    about.description,
    '',
    `Based in New Delhi, India. Contact: ${heroEmail}. Site: ${SITE_ORIGIN}. Resume: ${RESUME_ORIGIN}.`,
  ].join('\n');
}

function pagesSection(): string {
  return [
    '## Pages',
    '',
    `- [Home](${SITE_ORIGIN}/): Overview with about, experience, projects, stack, GitHub activity and contact`,
    `- [Experience](${SITE_ORIGIN}/#experience): Where ${about.name} has worked`,
    `- [Projects](${SITE_ORIGIN}/#projects): Featured work, grouped by area`,
    `- [Stack](${SITE_ORIGIN}/#stack): Languages, frameworks and tools in daily use`,
    `- [GitHub activity](${SITE_ORIGIN}/#github): Recent commit rhythm`,
    `- [Resume](${RESUME_ORIGIN}): One page resume, also at ${SITE_ORIGIN}/resume`,
    `- [Contact](${SITE_ORIGIN}/#contact): ${contactConfig.description}`,
  ].join('\n');
}

function experienceSection(full: boolean): string {
  const lines = ['## Experience', ''];
  for (const role of experiences) {
    lines.push(
      `- ${role.position}, ${role.company} (${role.startDate} to ${role.endDate}, ${role.location})`,
    );
    if (full) {
      for (const bullet of role.description) lines.push(`  - ${bullet}`);
    }
  }
  lines.push('', '## Education', '');
  for (const entry of education) {
    lines.push(
      `- ${entry.degree}, ${entry.school}, ${entry.location} (${entry.period})`,
    );
  }
  return lines.join('\n');
}

function profilesSection(): string {
  return [
    '## Profiles',
    '',
    ...socialLinks.map((link) => `- [${link.name}](${link.href})`),
  ].join('\n');
}

/** The index: who, what, and where to read more. */
export function buildLlmsTxt(): string {
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return [
    header(),
    pagesSection(),
    ['## Featured projects', '', ...featured.map(projectLine)].join('\n'),
    experienceSection(false),
    profilesSection(),
    [
      '## Optional',
      '',
      `- [Full text for assistants](${SITE_ORIGIN}/llms-full.txt): Everything above plus every role in full and how the larger projects work`,
      ...rest.map(projectLine),
    ].join('\n'),
  ].join('\n\n');
}

/** Everything in one document, project notes included. */
export function buildLlmsFullTxt(): string {
  const notes = projects
    .filter((project) => projectNotes[project.slug])
    .map((project) =>
      [
        `### ${project.title}`,
        '',
        `Role: ${project.role}. Period: ${project.period}. Status: ${STATUS_LABEL[project.status]}.`,
        `Stack: ${project.stack.join(', ')}.`,
        '',
        ...projectNotes[project.slug].map((note) => `- ${note}`),
      ].join('\n'),
    );

  return [
    header(),
    pagesSection(),
    ['## All projects', '', ...projects.map(projectLine)].join('\n'),
    experienceSection(true),
    profilesSection(),
    ['## How the larger projects work', '', notes.join('\n\n')].join('\n'),
  ].join('\n\n');
}
