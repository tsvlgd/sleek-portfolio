/**
 * How the larger projects work, one fact per line, keyed by project slug.
 *
 * Only llms-full.txt prints these, so an assistant can answer deeper questions
 * than the short descriptions in `src/config/Projects.tsx` allow. They live
 * here rather than in that file because the command bar ships it to the
 * browser. Every line must stay true of the public code.
 */
export const projectNotes: Record<string, string[]> = {
  'coding-agent-harness': [
    'Runs in the terminal against any OpenAI compatible provider, with no hosted service in between.',
    'Tools come from three places: built in ones, MCP servers, and tools found in the project. Every call takes the same path: validate, run hooks, check approval, execute.',
    'Approval is a policy, not a model decision. Modes range from asking before every change to running unattended, and dangerous commands are always blocked.',
    'Long sessions are compacted to stay inside the context limit. Sessions can be saved, resumed and checkpointed, so a bad turn is recoverable.',
    'Public on GitHub with 29 tests.',
  ],
  'flyrank-backend': [
    'A task management API, the primary work of a backend internship at FlyRank AI. Asynchronous end to end.',
    'Search, filtering and totals happen in the database, and duplicates are stopped by a database constraint.',
    'Migrations run when the container starts, so the schema is never behind the code.',
    'The readiness check covers both PostgreSQL and Redis. Redis is optional at startup.',
    'Integration tests run against a separate, real database.',
    'Sign in through an identity provider and rate limiting were added before the internship ended.',
  ],
  'fullstack-ml': [
    'Predicts telecom customer churn, from raw data to a FastAPI service with a Gradio interface.',
    'Data is validated first. If any check fails the run stops and the failure is recorded.',
    'Trained with XGBoost, with the class imbalance handled explicitly. Metrics and the input dataset are tracked in MLflow.',
    'The decision threshold is 0.35 rather than 0.5, because missing a customer who leaves costs more than flagging too many.',
    'The exact feature order is saved with the model and reloaded for predictions, so training and serving cannot drift apart.',
    'Deployed through GitHub Actions and a Docker image to AWS ECS.',
  ],
  'osint-engine': [
    'Works out who a person or company is, finds their primary domain, then adds technical and corporate registry records.',
    'Installs as a command line tool, with an optional Streamlit interface. Reports come out as Markdown, JSON or PDF.',
    'Large platforms are rejected as domain candidates, and records under 0.5 confidence are dropped as false positives.',
    'Every source sits behind the same adapter, so replacing one means writing one adapter.',
  ],
  'rl-code-review-agent': [
    'Three stages: code style, shell injection security, then structural complexity. The agent moves on once a stage is cleared at a reward of 0.95.',
    'The reward weighs passing unit tests and static analysis quality equally.',
    'The target function must keep its name and argument count, so an agent cannot score by deleting or renaming it.',
    'Runs as a Hugging Face Space with a Qwen 2.5 Coder 7B baseline agent.',
  ],
  'veda-ai': [
    'The PDFs go straight to a vision model with no separate text recognition step, so diagrams and margin notes keep their place on the page.',
    'The reviewer sees the questions on one side and the answer sheet on the other, with the matching region highlighted. An answer can span several pages.',
    'Model output is validated against one schema before it reaches the review screen.',
    'When Gemini is unavailable, a LLaMA model on Groq takes over and the result keeps the same shape.',
    'Files are processed per request and discarded. Nothing is stored.',
  ],
};
