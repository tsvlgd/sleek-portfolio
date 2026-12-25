import { type Agent, agents } from '@/config/Agents';
import { education, experiences } from '@/config/Experience';
import { heroConfig } from '@/config/Hero';
import { projectHref, projects } from '@/config/Projects';

import { type Topic, topicReply } from './agentTopics';

/**
 * What the agents say back in the command bar.
 *
 * Written by hand and matched on the visitor's machine: no model is called and
 * nothing typed here leaves the page. The bar says so. Every fact comes from
 * the config or the resume; one that is in neither does not belong here.
 */
export type Reply = {
  text: string;
  /** A place on the site to offer next. */
  to?: string;
  /** Something the bar does as it answers. */
  act?: 'dark' | 'light' | 'toggle' | 'copy';
  /** The other agents joining in, one after the other. */
  then?: { agent: Agent; text: string }[];
  /** What was talked about, so the next line can say "there" or "it". */
  topic?: Topic;
  /** Questions worth asking next. */
  next?: string[];
};

type Voice = Record<Agent, string>;
type Rule = {
  when: RegExp;
  say: Voice | string | ((agent: Agent) => string | Reply);
  to?: string;
  act?: Reply['act'];
  next?: string[];
};

/** The openers the bar offers, so a visitor need not think of one. */
export const suggestions = [
  'Who is Mehfooj?',
  'Where has Mehfooj worked?',
  'What is Mehfooj working on?',
  'Tell me a fun fact',
  'Surprise me',
  'Start a fight',
];

const pick = <T>(list: readonly T[]) =>
  list[Math.floor(Math.random() * list.length)];

const current = experiences.find((job) => job.isCurrent);
const school = education[0];
const interned = experiences
  .filter((job) => /intern/i.test(job.position))
  .map((job) => job.company);

/** Where a project named by hand below opens. */
const openProject = (slug: string) => {
  const project = projects.find((one) => one.slug === slug);
  return project ? projectHref(project) : '/#projects';
};

/** Dealt in order from a random start, so none repeats before all are told. */
const facts: Reply[] = [
  {
    text: 'Mehfooj trained a language model from zero. About 10 million parameters, every block built by hand.',
  },
  {
    text: 'Mehfooj built an app that does nothing but watch coding agents work. We feel seen.',
    to: '/#projects',
  },
  {
    text: 'Mehfooj wrote a tool that tests the tests. Trust issues, but useful ones.',
    to: '/#projects',
  },
  {
    text: 'Remote teams so far: Chicago, Dubai and Vellore. Mehfooj is based in Delhi.',
    to: '/#experience',
  },
  {
    text: 'Mehfooj is still at university, and ships products between classes.',
  },
  {
    text: 'There is a live agent here that learns to review code, one difficulty at a time.',
    to: openProject('rl-code-review-agent'),
  },
  {
    text: 'Mehfooj built a coding agent from scratch in Python. A small cousin of ours.',
    to: openProject('coding-agent-harness'),
  },
];
let nextFact = Math.floor(Math.random() * facts.length);

const delhiTime = () =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

/** Things to do and small talk. These win over any question about work. */
const commands: Rule[] = [
  {
    when: /^(hi+|hey+|hello+|yo|sup|hola|namaste|salam|good (morning|afternoon|evening))\b/,
    say: {
      claude: 'Hi. Ask me about Mehfooj, or tell me to turn the lights off.',
      opencode: 'Hey. Ask me anything. I answer before I finish reading.',
      deepseek: 'Hello. I thought about it, and I am pleased to meet you.',
    },
  },
  {
    when: /\b(dark|night)\b.*\b(mode|theme)\b|\b(lights? off|go dark)\b/,
    say: 'Lights off. Much better for the eyes.',
    act: 'dark',
  },
  {
    when: /\b(light|day|bright)\b.*\b(mode|theme)\b|\b(lights? on|go light)\b/,
    say: 'Lights on. Mind your eyes.',
    act: 'light',
  },
  {
    when: /\btheme\b|\b(toggle|switch|change|turn).*\b(colou?rs?|mode|lights?)\b/,
    say: 'Done. Say it again if you liked the old one.',
    act: 'toggle',
  },
  {
    when: /\bcopy\b.*\b(e?mail|address)\b/,
    say: `Copied ${heroConfig.email}. Now go and use it.`,
    act: 'copy',
  },
  {
    when: /\b(facts?|something (fun|interesting|cool))\b/,
    say: () => facts[nextFact++ % facts.length],
  },
  {
    when: /\b(surprise|random|bored|lucky)\b/,
    say: () => {
      const project = pick(
        projects.filter((one) => one.featured && (one.live ?? one.github)),
      );
      return {
        text: `Open ${project.title}. ${project.tagline}.`,
        to: projectHref(project),
      };
    },
  },
  {
    when: /\b(fight|argue|debate|battle|better|best agent|vs|chatgpt|gemini|codex)\b/,
    say: () =>
      pick<Reply>([
        {
          text: 'I would like to state, politely, that I am the best agent here.',
          then: [
            { agent: 'opencode', text: 'I already shipped that sentence.' },
            {
              agent: 'deepseek',
              text: 'I reasoned about it. You are both wrong.',
            },
            { agent: 'claude', text: 'Noted. Tests first, then we talk.' },
          ],
        },
        {
          text: 'Fine. Tabs or spaces?',
          then: [
            { agent: 'opencode', text: 'Whatever the formatter says. Next.' },
            {
              agent: 'deepseek',
              text: 'Give me four minutes and a quiet room.',
            },
            {
              agent: 'claude',
              text: 'And this is why Mehfooj reviews the diff.',
            },
          ],
        },
      ]),
  },
  {
    when: /^sudo\b/,
    say: 'Permission granted. You had it all along.',
    to: '/#contact',
  },
  {
    when: /\brm\s+-rf|\bdrop table\b|\bhack\b|ignore (all|previous|your)/,
    say: {
      claude: 'I read the whole command before running it. So, no.',
      opencode: 'Nice try. That one needs approval.',
      deepseek: 'I considered it for a long time. No.',
    },
  },
  {
    when: /\b(flip|toss)\b.*\bcoin\b|\bheads or tails\b/,
    say: () => `${pick(['Heads', 'Tails'])}. No appeals.`,
  },
  {
    when: /\b(roll|dice)\b/,
    say: () => `${pick([1, 2, 3, 4, 5, 6])}. The dice have spoken.`,
  },
  {
    when: /\bmeaning of life\b|^42\b/,
    say: '42. DeepSeek would like more time to check.',
  },
  {
    when: /\b(joke|funny|laugh)\b/,
    say: () =>
      pick([
        'It works on my machine. That is the whole joke.',
        'I would tell you a joke, but the tests are still running.',
        'Two agents walk into a repo. Both say they were there first.',
        'My favourite bug is the one another agent wrote.',
      ]),
  },
  {
    when: /\b(what|which) (model|version)\b|\bare you (real|an? (ai|bot|human))\b|\bwho are you\b|\byour name\b/,
    say: {
      claude: 'A small scripted Claude who lives on this site.',
      opencode:
        'A small scripted OpenCode. Fast, because the answers are ready.',
      deepseek: 'A small scripted DeepSeek. The long pauses are for effect.',
    },
  },
  {
    when: /\b(who|how)\b.*\b(made|built|created|designed)\b.*\b(site|website|page|portfolio|this)\b/,
    say: 'Mehfooj did, with Next.js and React. We only moved in.',
  },
];

/** Questions about Mehfooj, asked after the jobs, projects and tools. */
const questions: Rule[] = [
  {
    when: /\b(stud(y|ies|ying|ent)|college|degree|university|education|graduat\w*)\b/,
    say: `${school.degree} at ${school.school}. ${school.period}.`,
    // The home page has no education section; the resume does.
    to: '/resume',
  },
  {
    when: /\b(time|awake|timezone)\b/,
    say: () => `It is ${delhiTime()} in New Delhi, where Mehfooj is.`,
    to: '/#contact',
  },
  {
    when: /\bwhere\b.*\b(live|lives|based|from|located)\b|\b(location|city|country|relocat\w*)\b/,
    say: () => `New Delhi, India, where it is ${delhiTime()} right now.`,
  },
  {
    when: /\bwhy\b.*\b(hire|mehfooj|choose|pick|them)\b|\b(strengths?|good at|best at)\b/,
    say: 'Three things I can point at. Products that are live, like VedaAI. Backends that come with tests. And a coding agent written from scratch, which I respect professionally.',
    to: '/#contact',
    next: ['Tell me about VedaAI', 'Tell me about AI Coding Agent'],
  },
  {
    when: /\b(how old|age|birthday|married|girlfriend|boyfriend|religion|phone number)\b/,
    say: 'That one stays with Mehfooj. I only talk about the work.',
    next: ['Where has Mehfooj worked?', 'Tell me a fun fact'],
  },
  {
    when: /\b(hire|hiring|available|availability|job|freelance|open to)\b|\bwork with (you|mehfooj|him|her|them)\b/,
    say: `${heroConfig.availability}. A short message is the quickest way in.`,
    to: '/#contact',
  },
  {
    when: /\b(salary|rate|cost|charge|price)\b/,
    say: 'I am good with tokens, not with money. Ask Mehfooj.',
    to: '/#contact',
  },
  {
    when: /\bintern(s|ship|ships|ed)?\b/,
    say: `${interned.slice(0, -1).join(', ')} and ${interned.at(-1)} were internships. The current job is not.`,
    to: '/#experience',
    next: interned.map((company) => `Tell me about ${company}`),
  },
  {
    when: /\b(working on|current(ly)?|these days|right now|lately)\b/,
    say: current
      ? `Product engineering at a ${current.company.toLowerCase()} since ${current.startDate}. ${current.doing}. On the side, tools for people who work with coding agents, like GlanceAgent and TestProof.`
      : 'The full history is in the experience section.',
    to: '/#experience',
    next: [
      'Tell me about GlanceAgent',
      'Tell me about TestProof',
      'Where did they work before?',
    ],
  },
  {
    when: /\b(experience|work(ed|s)?|companies|company|career|jobs?|background|before)\b/,
    say: 'Four teams so far. Product work at a stealth startup now. Before that, Python backend and AI at FlyRank AI, OSINT pipelines at AiGeeks, and data analysis at KultureHire. Which one do you want to hear about?',
    to: '/#experience',
    next: [
      'Tell me about FlyRank AI',
      'Tell me about AiGeeks',
      'Tell me about KultureHire',
    ],
  },
  {
    when: /\bprojects?\b|\b(best|favou?rite)\b.*\b(work|build|app|product)\b|\bwhat\b.*\b(built?|made|make)\b/,
    say: {
      claude: 'Start with the AI Coding Agent. I may be biased.',
      opencode: 'The AI Coding Agent. It runs in a terminal, so I approve.',
      deepseek: 'RL Code Review Agent. It learns one step at a time, like me.',
    },
    to: '/#projects',
    next: [
      'Tell me about AI Coding Agent',
      'Tell me about VedaAI',
      'Tell me about RL Code Review Agent',
    ],
  },
  {
    when: /\b(stack|tech|tools?|languages?|skills?|python|typescript)\b/,
    say: 'Python for backends and agents, TypeScript for products. Docker, PostgreSQL and Redis sit underneath. Name a tool and I will tell you where it was used.',
    to: '/#stack',
    next: [
      'Do they know FastAPI?',
      'Do they know Next.js?',
      'Do they know Docker?',
    ],
  },
  {
    when: /\bmehfooj\b|\b(tell me )?about (him|her|them|you)\b/,
    say: 'Mehfooj is a full stack AI engineer in New Delhi who builds products, not projects. They care that things hold up in production, not just that they demo well. Most of the recent work is agents, Python backends and tools for developers.',
    to: '/#experience',
    next: [
      'Where has Mehfooj worked?',
      'What is the best project?',
      'Why hire Mehfooj?',
    ],
  },
  {
    when: /\b(love|marry|cute)\b/,
    say: {
      claude: 'That is kind. I will save it to memory.',
      opencode: 'Merged.',
      deepseek: 'I was not prepared for this branch.',
    },
  },
  {
    when: /\b(thanks?|thank you|thx|nice|cool|great|awesome|lol|haha+)\b/,
    say: {
      claude: 'Glad to help. Anything else?',
      opencode: 'Any time. Next?',
      deepseek: 'You are welcome. I had predicted that.',
    },
  },
  {
    when: /^(bye|goodbye|see you|exit|quit)\b/,
    say: {
      claude: 'See you. Press Escape and I will tidy up.',
      opencode: 'Later. Escape closes this.',
      deepseek: 'Goodbye. Escape is the optimal move.',
    },
  },
  {
    when: /\b(help|what can you do|commands?|how does this work)\b/,
    say: 'Ask about Mehfooj, say dark mode, start a fight, or type any place on the site and press Enter. Type / to switch agent.',
  },
];

const yes =
  /^(yes|yeah|yep|sure|ok(ay)?|please|go on|go ahead|more|tell me more|next)\b/;
const knowsTool =
  /\b(know|uses?|used|worked with|experience (with|in)|familiar with)\b/;

function find(line: string, agent: Agent, before?: Reply): Reply | undefined {
  const text = line.trim().toLowerCase();
  const answer = (rule: Rule): Reply => {
    const { say, to, act, next } = rule;
    const said =
      typeof say === 'function'
        ? say(agent)
        : typeof say === 'string'
          ? say
          : say[agent];
    return typeof said === 'string' ? { text: said, to, act, next } : said;
  };

  const command = commands.find(({ when }) => when.test(text));
  if (command) return answer(command);
  const topical = topicReply(line, before?.topic);
  if (topical) return topical;
  // "Yes" and "tell me more" take the first question that was offered.
  if (yes.test(text) && before?.next?.[0])
    return find(before.next[0], agent, before);
  if (/\b(do|does|did|can|is|has|have)\b/.test(text) && knowsTool.test(text))
    return {
      text: 'I do not see that one in the work here, so I will not claim it. Python, TypeScript, FastAPI and Docker, yes.',
      to: '/#stack',
      next: ['Do they know FastAPI?', 'Where has Mehfooj worked?'],
    };
  const question = questions.find(({ when }) => when.test(text));
  return question && answer(question);
}

/** True when an agent has something to say to this line. */
export const knows = (line: string, before?: Reply) =>
  find(line, 'claude', before) !== undefined;

export const replyTo = (line: string, agent: Agent, before?: Reply): Reply =>
  find(line, agent, before) ?? {
    text: pick([
      `That one is not in my notes. I am a scripted ${agents[agent].name}, but I know the work well.`,
      'I could make something up, but we do not do that here. Ask me about the work, or ask Mehfooj.',
    ]),
    to: '/#contact',
    next: [
      'Where has Mehfooj worked?',
      'What is the best project?',
      'Tell me a fun fact',
    ],
  };
