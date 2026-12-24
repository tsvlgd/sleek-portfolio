import { type Experience, experiences } from '@/config/Experience';
import { type Project, projects } from '@/config/Projects';

import type { Reply } from './agentReplies';

/**
 * The part of the conversation that is about Mehfooj's work: any job, any
 * project, any tool, and follow ups such as "what did they build there" or
 * "tell me more". Answers are put together from the config, so a new job or
 * project is known here the moment it is added there.
 */
export type Topic =
  | { kind: 'job'; job: Experience }
  | { kind: 'project'; project: Project };

/** Shorter names people type. The full title and slug always work. */
const alsoCalled: Record<string, string[]> = {
  'Stealth Startup': ['stealth', 'startup', 'current job', 'current company'],
  'FlyRank AI': ['flyrank', 'fly rank'],
  AiGeeks: ['aigeek', 'ai geeks', 'geeks', 'intelfetch'],
  KultureHire: ['kulture', 'culture hire', 'culturehire'],
  'coding-agent-harness': ['coding agent', 'agent harness'],
  'glance-agent': ['glance'],
  'rl-code-review-agent': ['code review agent', 'rl agent', 'review agent'],
  'veda-ai': ['veda'],
  'coupon-api': ['coupon'],
  'fullstack-ml': ['fullstack ml', 'churn'],
  'gpt-from-scratch': ['gpt', 'language model'],
  mle: ['first principles'],
};

const plain = (text: string) =>
  ` ${text
    .toLowerCase()
    .replace(/['’]s\b/g, '')
    .replace(/[^a-z0-9+#.]+/g, ' ')
    .replace(/\.(?=\s|$)/g, '')
    .trim()} `;
const mentions = (line: string, name: string) => {
  const text = plain(line);
  const wanted = plain(name);
  return (
    text.includes(wanted) || text.includes(` ${wanted.replaceAll(' ', '')} `)
  );
};

/** "a, b and c" */
const list = (items: string[]) =>
  items.length < 2
    ? (items[0] ?? '')
    : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
/** "Built the thing." reads "built the thing" inside a sentence. */
const inner = (line: string) => {
  const text = line.replace(/\.$/, '');
  // Names keep their capital.
  return /^(Python|[A-Z]{2})/.test(text)
    ? text
    : text.charAt(0).toLowerCase() + text.slice(1);
};

function findTopic(line: string): Topic | undefined {
  // "FlyRank Backend" is a project and "FlyRank" a job: longer names first.
  const names = [
    ...projects.map((project) => ({
      topic: { kind: 'project', project } as Topic,
      names: [project.title, project.slug, ...(alsoCalled[project.slug] ?? [])],
    })),
    ...experiences.map((job) => ({
      topic: { kind: 'job', job } as Topic,
      names: [job.company, ...(alsoCalled[job.company] ?? [])],
    })),
  ]
    .flatMap(({ topic, names }) => names.map((name) => ({ topic, name })))
    .sort((a, b) => b.name.length - a.name.length);
  return names.find(({ name }) => mentions(line, name))?.topic;
}

const place = (job: Experience) => job.location.split(',')[0];

function when(job: Experience) {
  return job.isCurrent
    ? `since ${job.startDate}`
    : `from ${job.startDate} to ${job.endDate}`;
}

type Ask = 'intro' | 'built' | 'tools' | 'when' | 'next' | 'link' | 'title';

function whatIsAsked(line: string): Ask {
  const text = plain(line);
  if (/ (after|next|then|before|previous(ly)?) /.test(text)) return 'next';
  if (/ (when|how long|dates?|duration|months?|years?) /.test(text))
    return 'when';
  if (
    / (tools?|stack|tech|technolog\w+|languages?|built with|made with) /.test(
      text,
    )
  )
    return 'tools';
  if (/ (title|position|intern(ship)?|role) /.test(text)) return 'title';
  if (/ (link|code|repo|github|live|demo|try|see it|open it) /.test(text))
    return 'link';
  if (
    / (built|build|did|do|done|work(ed)? on|ship(ped)?|made|achieve\w*|highlights?|more|detail\w*|how|learn(ed)?|best part) /.test(
      text,
    )
  )
    return 'built';
  return 'intro';
}

function aboutJob(job: Experience, ask: Ask): Reply {
  const at = experiences.indexOf(job);
  const later = experiences[at - 1];
  const earlier = experiences[at + 1];
  const remote = job.location.includes('(Remote)');
  const base = { topic: { kind: 'job', job } as Topic, to: '/work-experience' };
  const other = earlier ?? later;
  const questions = {
    built: 'What did they build there?',
    tools: 'Which tools did they use there?',
    when: 'How long was that?',
    other: `Tell me about ${other.company}`,
  };

  if (ask === 'built')
    return {
      ...base,
      text:
        job.highlights.length > 1
          ? `At ${job.company}, Mehfooj ${inner(job.highlights[0])}. They also ${inner(job.highlights[1])}.`
          : `At ${job.company} it is ${inner(job.highlights[0])}.`,
      next: [questions.tools, questions.when, questions.other],
    };
  if (ask === 'tools')
    return {
      ...base,
      text: `Mostly ${list(job.technologies.map(({ name }) => name))}.`,
      next: [questions.built, questions.when, questions.other],
    };
  if (ask === 'when')
    return {
      ...base,
      text: job.isCurrent
        ? `Since ${job.startDate}, and still going.`
        : `${job.startDate} to ${job.endDate}${remote ? `, working remotely with the ${place(job)} team` : ''}.`,
      next: [questions.built, questions.tools, questions.other],
    };
  if (ask === 'title')
    return {
      ...base,
      text: job.isCurrent
        ? `The title is ${job.position}. The work is ${inner(job.doing)}.`
        : `The title was ${job.position}. The work was ${inner(job.doing)}.`,
      next: [questions.built, questions.tools, questions.other],
    };
  if (ask === 'next' && later) return aboutJob(later, 'intro');
  return {
    ...base,
    text: job.isCurrent
      ? `That is where Mehfooj works now, ${when(job)}. ${job.doing}. The name stays secret, even from me.`
      : `Mehfooj worked with ${job.company} ${when(job)}${remote ? `, remotely with the ${place(job)} team` : ` in ${place(job)}`}. ${job.doing}.`,
    next: [questions.built, questions.tools, questions.other],
  };
}

function aboutProject(project: Project, ask: Ask): Reply {
  const featured = projects.filter((one) => one.featured);
  const at = featured.indexOf(project);
  const other = featured[(at + 1) % featured.length];
  const page = project.details
    ? `/projects/${project.slug}`
    : (project.live ?? project.github ?? '/projects');
  const base = {
    topic: { kind: 'project', project } as Topic,
    to: page,
  };
  const questions = {
    tools: 'What is it built with?',
    built: 'What is the best part?',
    other: `Tell me about ${other.title}`,
  };
  // The descriptions are written in the first person in places; an agent
  // repeating those would claim the work as its own.
  const sentences = project.description.split(/(?<=\.)\s+/);
  const theirs = sentences.filter((one) => !/\b(I|my|me)\b/.test(one));
  const detail =
    theirs[0] === sentences[0]
      ? theirs.slice(0, 2).join(' ')
      : `${project.tagline}. ${project.highlight ? `${project.highlight}.` : ''}`;

  if (ask === 'tools')
    return {
      ...base,
      text: `${project.title} is built with ${list(project.stack)}.`,
      next: [questions.built, questions.other],
    };
  if (ask === 'built')
    return {
      ...base,
      text: project.highlight
        ? `${project.highlight}. That is the part I would show first.`
        : detail || `${project.tagline}.`,
      next: [questions.tools, questions.other],
    };
  if (ask === 'link')
    return {
      ...base,
      text: project.live
        ? `It is live${project.github ? ', and the code is public' : ''}. Press Enter to open it.`
        : project.github
          ? 'The code is public. Press Enter to open it.'
          : 'There is no public link for that one yet.',
      next: [questions.tools, questions.other],
    };
  if (ask === 'when')
    return {
      ...base,
      text: `${project.title}: ${project.period}.`,
      next: [questions.built, questions.other],
    };
  if (ask === 'next') return aboutProject(other, 'intro');
  return {
    ...base,
    text: detail || `${project.tagline}.`,
    next: [questions.built, questions.tools, questions.other],
  };
}

/** Every tool on a job or a project, with where it was used. */
function aboutTool(line: string): Reply | undefined {
  const names = new Set([
    ...experiences.flatMap((job) => job.technologies.map(({ name }) => name)),
    ...projects.flatMap((project) => project.stack),
  ]);
  const tool = [...names]
    .sort((a, b) => b.length - a.length)
    .find((name) => mentions(line, name));
  if (!tool) return;
  const jobs = experiences
    .filter((job) => job.technologies.some(({ name }) => name === tool))
    .map((job) => job.company);
  const built = projects.filter((project) => project.stack.includes(tool));
  const where = [
    jobs.length ? `at ${list(jobs)}` : '',
    built.length
      ? `in ${list(built.slice(0, 3).map(({ title }) => title))}`
      : '',
  ].filter(Boolean);
  return {
    text: `Yes. Mehfooj has used ${tool} ${where.join(', and ')}.`,
    to: '/#stack',
    next: [
      ...(jobs[0] ? [`Tell me about ${jobs[0]}`] : []),
      ...(built[0] ? [`Tell me about ${built[0].title}`] : []),
    ],
  };
}

/** "there", "it", "that job": the line leans on what was said before. */
const leansBack =
  /\b(there|it|that|this|they|those|he|she)\b|^(and|what about|how about|tools?|stack|when|how long|more|tell me more|details?|link|code|demo)\b/i;

export function topicReply(line: string, before?: Topic): Reply | undefined {
  const named = findTopic(line);
  const topic =
    named ?? (before && leansBack.test(line.trim()) ? before : undefined);
  if (!topic) return aboutTool(line);
  const ask = whatIsAsked(line);
  // Leaning back works only for a question this topic can answer.
  if (!named && ask === 'intro') return aboutTool(line);
  return topic.kind === 'job'
    ? aboutJob(topic.job, ask)
    : aboutProject(topic.project, ask);
}
