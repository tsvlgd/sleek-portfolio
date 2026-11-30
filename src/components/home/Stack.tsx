import Docker from '@/components/technologies/Docker';
import FastAPI from '@/components/technologies/FastAPI';
import MongoDB from '@/components/technologies/MongoDB';
import NextJs from '@/components/technologies/NextJs';
import NodeJs from '@/components/technologies/NodeJs';
import PostgreSQL from '@/components/technologies/PostgreSQL';
import Python from '@/components/technologies/Python';
import ReactIcon from '@/components/technologies/ReactIcon';
import TailwindCss from '@/components/technologies/TailwindCss';
import TypeScript from '@/components/technologies/TypeScript';

const TECHNOLOGIES: Array<{ name: string; icon: React.ComponentType }> = [
  { name: 'Python', icon: Python },
  { name: 'TypeScript', icon: TypeScript },
  { name: 'JavaScript', icon: TypeScript },
  { name: 'Node.js', icon: NodeJs },
  { name: 'Next.js', icon: NextJs },
  { name: 'React', icon: ReactIcon },
  { name: 'FastAPI', icon: FastAPI },
  { name: 'PostgreSQL', icon: PostgreSQL },
  { name: 'MongoDB', icon: MongoDB },
  { name: 'Docker', icon: Docker },
  { name: 'Tailwind CSS', icon: TailwindCss },
];

/**
 * The stack, as one set of tools. Each item carries its icon; concepts that
 * have no icon (agent runtimes, evaluation harnesses, and the rest) are left
 * out, because a text only chip next to an icon reads as unfinished.
 */
export function Stack() {
  return (
    <ul className="flex flex-wrap gap-3">
      {TECHNOLOGIES.map((tech) => {
        const Icon = tech.icon;
        return (
          <li
            key={tech.name}
            className="border-border/70 text-muted-foreground flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[11px]"
          >
            <Icon />
            {tech.name}
          </li>
        );
      })}
    </ul>
  );
}
