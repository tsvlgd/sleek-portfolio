import { heroConfig } from '@/config/Hero';
import { ogContentType, ogSize, renderPersonCard } from '@/lib/og';

// A page's own metadata replaces the inherited Open Graph block, so a route
// without this file would ship no share image at all.
export const alt = `Contact, ${heroConfig.name}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderPersonCard('Contact');
}
