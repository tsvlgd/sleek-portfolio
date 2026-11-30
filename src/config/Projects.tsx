export type ProjectStatus = 'live' | 'active' | 'building' | 'wip';

/** Home page groups, in the order they appear. */
export const projectCategories = ['AI Engineering', 'Full Stack'] as const;
export type ProjectCategory = (typeof projectCategories)[number];

export interface Project {
  slug: string;
  title: string;
  /** One line. Sells the project, not the stack. */
  tagline: string;
  description: string;
  period: string;
  role: string;
  stack: string[];
  /** The single reason this project earns a place on the page. */
  highlight?: string;
  status: ProjectStatus;
  github?: string;
  live?: string;
  /** Surfaces the project on the home page. */
  featured: boolean;
  /** The home page group a featured project is listed under. */
  category?: ProjectCategory;
  /** Gives the project a case study route at /projects/<slug>. */
  details: boolean;
}

/**
 * The catalogue, synced with the resume at `src/data/resume/main.tex`.
 *
 * Rules this list follows:
 *  - Only work that is publicly verifiable, or work marked in progress with no
 *    public link. Never a fork presented as original.
 *  - `live` means the thing is deployed and usable. A public repository with no
 *    deployment is `active`. Do not label a repository as live.
 *  - Taglines and descriptions speak in product terms. What the thing does for
 *    a person, not which library does it internally.
 *  - Order is conviction, not chronology.
 */
export const projects: Project[] = [
  {
    slug: 'coding-agent-harness',
    title: 'AI Coding Agent',
    tagline: 'A coding agent that runs from your terminal',
    description:
      'A terminal native coding agent built from scratch. It plans, calls tools, edits files and runs commands in a loop until the job is done, with one interface over more than one model provider. Every tool call passes through approval rules, and sessions can be saved and resumed.',
    period: '2026',
    role: 'Author',
    stack: ['Python', 'Tool calling', 'MCP', 'Groq', 'OpenAI'],
    highlight: 'Tool registry with approval gates, 29 tests',
    status: 'active',
    github: 'https://github.com/tsvlgd/coding-agent',
    featured: true,
    category: 'AI Engineering',
    details: true,
  },
  {
    slug: 'glance-agent',
    title: 'GlanceAgent',
    tagline: 'See what your coding agents are doing, from the top bar',
    description:
      'A GNOME Shell extension that shows the live status of Claude Code and OpenCode sessions. One glance tells you whether an agent is working, waiting for approval or finished, instead of cycling through terminal windows.',
    period: '2026',
    role: 'Author',
    stack: ['JavaScript', 'GNOME Shell', 'Developer tools'],
    highlight: 'Five states per agent, from idle to error',
    status: 'active',
    github: 'https://github.com/tsvlgd/ai-activity-monitor',
    live: 'https://tsvlgd.github.io/ai-activity-monitor/',
    featured: true,
    category: 'AI Engineering',
    details: false,
  },
  {
    slug: 'ctxtree',
    title: 'ctxtree',
    tagline: 'One memory tree for every coding agent',
    description:
      'A shared, git tracked memory tree for Claude Code, OpenCode, Codex and Antigravity. Each agent reads the same project context and writes back to it, so switching tools no longer means relearning the project from scratch.',
    period: '2026',
    role: 'Author',
    stack: ['Node.js', 'CLI', 'Agent memory'],
    highlight: 'One loader, one save standard, every agent',
    status: 'active',
    github: 'https://github.com/tsvlgd/ctxtree',
    featured: true,
    category: 'AI Engineering',
    details: false,
  },
  {
    slug: 'testproof',
    title: 'TestProof',
    tagline: 'Finds the bugs your tests would miss',
    description:
      'A command line tool that runs mutation testing on the lines a pull request changed, then writes the tests that would have caught the mutants. It scopes the run to the diff, so a full mutation suite does not have to run on every change.',
    period: '2026',
    role: 'Author',
    stack: ['Python', 'CLI', 'Mutation testing'],
    highlight: 'Diff scoped, so it fits in review',
    status: 'active',
    github: 'https://github.com/tsvlgd/testproof',
    featured: true,
    category: 'AI Engineering',
    details: false,
  },
  {
    slug: 'rl-code-review-agent',
    title: 'RL Code Review Agent',
    tagline: 'Teaches an agent to review code, one difficulty at a time',
    description:
      'A training environment for code review agents with three tiers: formatting first, then security holes, then genuinely hard structural problems. An agent only advances when it actually solves the tier. Scoring blends whether the code still works with how clean it is, so the shortest fix does not win by default. Live as a Hugging Face Space.',
    period: '2026',
    role: 'Author',
    stack: ['Python', 'Reinforcement learning', 'Ruff', 'Docker'],
    highlight: 'Live on Hugging Face with a 7B baseline agent',
    status: 'live',
    github: 'https://github.com/tsvlgd/rl-agent',
    live: 'https://huggingface.co/spaces/imsavvylegend/rl-code-review-agent',
    featured: true,
    category: 'AI Engineering',
    details: true,
  },
  {
    slug: 'veda-ai',
    title: 'VedaAI',
    tagline: 'Marking assessments from a photo of a paper',
    description:
      'A teacher photographs a question paper and a handwritten answer sheet. VedaAI reads both, matches every answer to its question, and returns the result as a review workspace where each mark sits on top of the original page. Deployed and in use.',
    period: '2026',
    role: 'Full stack',
    stack: ['TypeScript', 'Next.js', 'Vision models', 'Structured output'],
    highlight: 'Falls back to a second provider when the first one goes down',
    status: 'live',
    github: 'https://github.com/tsvlgd/veda-ai',
    live: 'https://veda-ai-eagu.onrender.com',
    featured: true,
    category: 'Full Stack',
    details: true,
  },
  {
    slug: 'coupon-api',
    title: 'Coupon API',
    tagline: 'Discount coupons, served with a test for every error case',
    description:
      'A REST API in Node, Express and TypeScript that creates, lists and applies discount coupons. Request validation, clear error responses and one error handler, plus a React page served by the same process. Storage sits behind one interface, so it runs on MongoDB or in memory with zero setup.',
    period: '2026',
    role: 'Author',
    stack: ['TypeScript', 'Node.js', 'Express', 'MongoDB', 'Jest'],
    highlight: 'Jest and Supertest across every error path',
    status: 'active',
    github: 'https://github.com/tsvlgd/coupon-api',
    featured: true,
    category: 'Full Stack',
    details: false,
  },
  {
    slug: 'osint-engine',
    title: 'OSINT Engine',
    tagline: 'Turns a name into a finished intelligence report',
    description:
      'Give it a person or a company and it does the searching: social discovery, domain and infrastructure checks, corporate records, then writes up what it found as Markdown, JSON or a formatted PDF. Installs as a command line tool, and the sources behind each step are swappable.',
    period: '2026',
    role: 'Author',
    stack: ['Python', 'asyncio', 'Pydantic', 'CLI', 'PDF reports'],
    highlight: 'Ships as a command line tool, not a notebook',
    status: 'live',
    github: 'https://github.com/tsvlgd/osint-engine',
    live: 'https://osint-prototype.streamlit.app/',
    featured: true,
    category: 'Full Stack',
    details: true,
  },
  {
    slug: 'flyrank-backend',
    title: 'FlyRank Backend',
    tagline: 'The task API behind the FlyRank platform',
    description:
      'The service I built during my internship: async throughout, with pooled database connections, migrations that run on startup, search and filtering handled in the database rather than in memory, and a readiness probe that fails loudly when either datastore is unhappy. Authentication and rate limiting landed in the final stretch.',
    period: '2026',
    role: 'Backend Engineer Intern',
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Alembic', 'Docker'],
    highlight: '13 integration tests passing against a real database',
    status: 'active',
    github: 'https://github.com/tsvlgd/flyrank-backend',
    featured: false,
    details: true,
  },
  {
    slug: 'fullstack-ml',
    title: 'Full Stack ML',
    tagline: 'Raw data all the way to a served, tracked model',
    description:
      'Churn prediction taken end to end: validation that refuses bad data, training with imbalance handled properly, every run tracked so results are reproducible, then a service and a small interface in front of it, deployed automatically on merge.',
    period: '2026',
    role: 'Author',
    stack: ['Python', 'XGBoost', 'MLflow', 'FastAPI', 'Docker', 'Actions'],
    highlight: 'Validate, train, track, serve, deploy',
    status: 'live',
    github: 'https://github.com/tsvlgd/fullstack-ML',
    live: 'https://huggingface.co/spaces/imsavvylegend/TelcoChurn-ML-Demo',
    featured: false,
    details: true,
  },
  {
    slug: 'agentic-patterns',
    title: 'Agentic Patterns',
    tagline: 'The four agent patterns, no framework in the way',
    description:
      'Reflection, tool use, planning and multi agent, each written directly against the model provider. No orchestration library, so every pattern is short enough to read in one sitting and you can see exactly why each one behaves the way it does.',
    period: '2025',
    role: 'Author',
    stack: ['Python', 'Groq', 'Agents'],
    highlight: 'Deliberately framework free',
    status: 'active',
    github: 'https://github.com/tsvlgd/agentic-patterns',
    featured: false,
    details: true,
  },
  {
    slug: 'gpt-from-scratch',
    title: 'GPT from Scratch',
    tagline: 'A working language model, built block by block',
    description:
      'Attention, positional encoding, normalisation and sampling, written out in PyTorch with nothing hidden. Useful for anyone who wants to know what sits underneath a language model instead of taking it on faith.',
    period: '2026',
    role: 'Author',
    stack: ['Python', 'PyTorch', 'Transformers'],
    highlight: 'About 10M parameters, trained from zero',
    status: 'active',
    github: 'https://github.com/tsvlgd/gpt-from-scratch',
    featured: false,
    details: false,
  },
  {
    slug: 'micrograd',
    title: 'micrograd',
    tagline: 'Automatic differentiation, small enough to read',
    description:
      'A tiny autograd engine where every operation is a scalar, plus a small neural network library on top with a familiar API. It installs as a package, and reading it end to end is the fastest way to understand what a framework is doing for you.',
    period: '2026',
    role: 'Author',
    stack: ['Python', 'Autograd'],
    highlight: 'Installable, not just a notebook',
    status: 'active',
    github: 'https://github.com/tsvlgd/micrograd',
    featured: false,
    details: false,
  },
  {
    slug: 'mle',
    title: 'MLE from First Principles',
    tagline: 'Machine learning engineering, written down',
    description:
      'A structured knowledge base: hand written implementations, Kaggle work, and tooling I wrote to keep the notebooks tidy. Finished material is kept apart from experiments still running, so it is obvious what to trust.',
    period: '2026',
    role: 'Author',
    stack: ['Python', 'NumPy', 'Jupyter'],
    highlight: '188 commits, 17 stars',
    status: 'active',
    github: 'https://github.com/tsvlgd/MLE',
    featured: false,
    details: false,
  },
];
