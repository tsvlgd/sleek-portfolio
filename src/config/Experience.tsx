import Docker from '@/components/technologies/Docker';
import FastAPI from '@/components/technologies/FastAPI';
import MongoDB from '@/components/technologies/MongoDB';
import NodeJs from '@/components/technologies/NodeJs';
import PostgreSQL from '@/components/technologies/PostgreSQL';
import Python from '@/components/technologies/Python';
import ReactIcon from '@/components/technologies/ReactIcon';
import TypeScript from '@/components/technologies/TypeScript';

export interface Technology {
  name: string;
  href?: string;
  /** Leave out when there is no real mark: initials only repeat the name. */
  icon?: React.ReactNode;
}

export interface Experience {
  company: string;
  /** The exact title, as on the resume. */
  position: string;
  /** What the work was, in casual words, for the home page (owner). */
  headline: string;
  /** What gets done there, one short line for the home page (owner). */
  doing: string;
  location: string;
  description: string[];
  /**
   * The same work, one line per point, for the home page. `description` stays
   * the full record for the resume and llms-full.txt.
   */
  highlights: string[];
  startDate: string;
  endDate: string;
  /** The site the company's LinkedIn page gives. Opened and checked. */
  website?: string;
  x?: string;
  linkedin?: string;
  github?: string;
  technologies: Technology[];
  isCurrent: boolean;
  /** The logo on the company's own LinkedIn page, square, 200px. */
  logo: string;
  /**
   * The logo sits on white. In dark mode it is inverted, so the four tiles
   * read as one grey set instead of two white squares beside two black ones.
   */
  logoOnWhite?: boolean;
}

export const experiences: Experience[] = [
  {
    company: 'Stealth Startup',
    position: 'Software Developer',
    headline: 'Product eng',
    doing: 'Full stack dev, Astro and GenAI',
    location: 'Delhi, India',
    startDate: 'Nov 2026',
    endDate: 'Present',
    description: ['Product engineering with TypeScript and React.'],
    highlights: ['Product engineering with TypeScript and React.'],
    technologies: [
      { name: 'TypeScript', icon: <TypeScript /> },
      { name: 'React', icon: <ReactIcon /> },
    ],
    isCurrent: true,
    logo: '/companies/stealth.webp',
  },
  {
    company: 'FlyRank AI',
    position: 'Backend Intern',
    headline: 'Python backend & AI eng',
    doing: 'Python services, AI evals and loops',
    location: 'Chicago, Illinois, United States (Remote)',
    startDate: 'Jul 2026',
    endDate: 'Oct 2026',
    description: [
      'Shipped async REST APIs in near daily commits with FastAPI, PostgreSQL and Redis: connection pooling, Alembic migrations, request validation, search and filter endpoints, and a health check that covers both datastores.',
      'Containerised the stack with Docker Compose, with migrations on startup, and wrote the integration suite: 13 tests passing against an isolated database. Fixed a duplicate insert race with a database level constraint.',
      'Added JWT authentication through an identity provider, protected routes, and Redis backed rate limiting.',
    ],
    highlights: [
      'Shipped async REST APIs with FastAPI, PostgreSQL and Redis in near daily commits.',
      'Containerised the stack with Docker Compose and wrote a 13 test integration suite.',
      'Added JWT authentication and Redis backed rate limiting.',
    ],
    technologies: [
      { name: 'Python', icon: <Python /> },
      { name: 'FastAPI', icon: <FastAPI /> },
      { name: 'PostgreSQL', icon: <PostgreSQL /> },
      {
        name: 'Redis',
        href: 'https://redis.io',
      },
      { name: 'Docker', icon: <Docker /> },
    ],
    isCurrent: false,
    website: 'https://flyrank.ai',
    logo: '/companies/flyrank.webp',
  },
  {
    company: 'AiGeeks',
    position: 'Software Engineer Intern',
    headline: 'OSINT & backend',
    doing: 'OSINT pipelines, cybersecurity, due diligence, backend',
    location: 'Dubai, United Arab Emirates (Remote)',
    startDate: 'May 2026',
    endDate: 'Jul 2026',
    description: [
      'Built low latency, deduplicated ingestion services for username, phone, email, website and domain targets on the Intelfetch platform, plus frontend and API integration across the stack.',
      'Architected a five layer reconnaissance pipeline: passive discovery, active resolution, web surface probing and threat intelligence, with Zod validated output at every stage.',
      'Designed an initial agentic orchestration layer on native Anthropic tool use, where the model only selects registered tools and deterministic execution rules remove hallucinated output.',
      'Led the architectural foundation and deployment of the end to end CI/CD infrastructure.',
    ],
    highlights: [
      'Built deduplicated ingestion services for the Intelfetch platform.',
      'Architected a five layer reconnaissance pipeline with validated output at every stage.',
      'Designed an agentic orchestration layer on Anthropic tool use.',
      'Led the CI/CD foundation and deployment.',
    ],
    technologies: [
      { name: 'TypeScript', icon: <TypeScript /> },
      { name: 'Python', icon: <Python /> },
      {
        name: 'Anthropic tool use',
      },
      {
        name: 'Node.js',
        href: 'https://nodejs.org',
        icon: <NodeJs />,
      },
      { name: 'PostgreSQL', icon: <PostgreSQL /> },
      { name: 'MongoDB', icon: <MongoDB /> },
      { name: 'Docker', icon: <Docker /> },
    ],
    isCurrent: false,
    website: 'https://aigeeks.ae',
    logo: '/companies/aigeeks.webp',
    logoOnWhite: true,
  },
  {
    company: 'KultureHire',
    position: 'Data Analyst Intern',
    headline: 'Data analyst',
    doing: 'Data cleaning, pipelines and performance metrics',
    location: 'Vellore, Tamil Nadu, India (Remote)',
    startDate: 'Mar 2025',
    endDate: 'Jul 2025',
    description: [
      'Built automated data cleaning and ETL pipelines, and derived performance metrics from large candidate datasets to improve product SLAs.',
    ],
    highlights: [
      'Built automated data cleaning and ETL pipelines.',
      'Derived performance metrics from large candidate datasets to improve product SLAs.',
    ],
    technologies: [
      { name: 'Python', icon: <Python /> },
      {
        name: 'SQL',
      },
      { name: 'PostgreSQL', icon: <PostgreSQL /> },
    ],
    isCurrent: false,
    website: 'https://www.kulturehire.com',
    logo: '/companies/kulturehire.webp',
    logoOnWhite: true,
  },
];

export const education = [
  {
    school: 'St. Andrews Institute of Technology & Management',
    location: 'Gurgaon / MDU Rohtak',
    degree: 'B.Tech, Computer Science (Data Science)',
    period: 'Jul 2023 to Jul 2027',
  },
];
