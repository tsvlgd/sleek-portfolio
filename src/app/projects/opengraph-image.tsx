import { heroConfig } from '@/config/Hero';
import { projects } from '@/config/Projects';
import { ogContentType, ogSize, renderShareCard } from '@/lib/og';

export const alt = `Projects by ${heroConfig.name}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderShareCard({
    eyebrow: 'Projects',
    title: 'Things I have built',
    subtitle: `${projects.length} projects across agent systems, AI products and backends.`,
  });
}
