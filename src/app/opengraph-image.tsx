import { heroConfig } from '@/config/Hero';
import { ogContentType, ogSize, renderPersonCard } from '@/lib/og';

export const alt = `${heroConfig.name}, ${heroConfig.title}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderPersonCard();
}
