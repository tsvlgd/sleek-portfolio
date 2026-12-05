import { experiences } from '@/config/Experience';
import { heroConfig } from '@/config/Hero';
import { ogContentType, ogSize, renderShareCard } from '@/lib/og';

export const alt = `Work experience of ${heroConfig.name}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderShareCard({
    eyebrow: 'Work',
    title: 'Where I have worked',
    subtitle: experiences.map((e) => e.company).join(', '),
  });
}
