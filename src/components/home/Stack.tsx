import AWS from '@/components/technologies/AWS';
import Bun from '@/components/technologies/Bun';
import Docker from '@/components/technologies/Docker';
import ExpressJs from '@/components/technologies/ExpressJs';
import FastAPI from '@/components/technologies/FastAPI';
import Github from '@/components/technologies/Github';
import JavaScript from '@/components/technologies/JavaScript';
import MongoDB from '@/components/technologies/MongoDB';
import NextJs from '@/components/technologies/NextJs';
import NodeJs from '@/components/technologies/NodeJs';
import PostgreSQL from '@/components/technologies/PostgreSQL';
import Prisma from '@/components/technologies/Prisma';
import Python from '@/components/technologies/Python';
import ReactIcon from '@/components/technologies/ReactIcon';
import TailwindCss from '@/components/technologies/TailwindCss';
import TypeScript from '@/components/technologies/TypeScript';
import Vercel from '@/components/technologies/Vercel';

const TECHNOLOGIES: Array<{ name: string; icon: React.ComponentType }> = [
  { name: 'Python', icon: Python },
  { name: 'TypeScript', icon: TypeScript },
  { name: 'JavaScript', icon: JavaScript },
  { name: 'Node.js', icon: NodeJs },
  { name: 'Next.js', icon: NextJs },
  { name: 'React', icon: ReactIcon },
  { name: 'FastAPI', icon: FastAPI },
  { name: 'Express', icon: ExpressJs },
  { name: 'PostgreSQL', icon: PostgreSQL },
  { name: 'MongoDB', icon: MongoDB },
  { name: 'Prisma', icon: Prisma },
  { name: 'Docker', icon: Docker },
  { name: 'Bun', icon: Bun },
  { name: 'AWS', icon: AWS },
  { name: 'GitHub', icon: Github },
  { name: 'Vercel', icon: Vercel },
  { name: 'Tailwind CSS', icon: TailwindCss },
];

/**
 * The stack, as one set of tools. Each item carries its icon; concepts that
 * have no icon (agent runtimes, evaluation harnesses, and the rest) are left
 * out, because a text only tile next to an icon reads as unfinished.
 *
 * Laid out as a grid of icon over name, with no chip outline: the icon is the
 * object, the name its caption. In dark mode the brand colours are greyed out
 * (`.stack-icon` in globals.css) and come back on hover, so the section stays
 * quiet until a visitor points at something.
 */
export function Stack() {
  return (
    <ul className="grid grid-cols-4 gap-x-1 gap-y-5 min-[24rem]:grid-cols-5 sm:grid-cols-9">
      {TECHNOLOGIES.map((tech) => {
        const Icon = tech.icon;
        return (
          <li
            key={tech.name}
            className="group text-foreground/75 hover:text-foreground flex flex-col items-center gap-2 text-center transition-colors duration-200"
          >
            <span className="stack-icon flex size-7 items-center justify-center transition-transform duration-300 ease-out group-hover:-translate-y-1 [&_svg]:size-full">
              <Icon />
            </span>
            <span className="text-[13px] leading-4 whitespace-nowrap">
              {tech.name}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
