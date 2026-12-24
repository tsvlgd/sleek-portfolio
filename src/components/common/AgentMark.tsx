import { type Agent, agents } from '@/config/Agents';

export function AgentMark({
  agent,
  className,
}: {
  agent: Agent;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden="true"
      className={className}
    >
      <path d={agents[agent].path} />
    </svg>
  );
}
