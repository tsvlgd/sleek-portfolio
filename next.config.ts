import type { NextConfig } from 'next';

import { RESUME_HOST } from './src/config/Hosts';

/**
 * Pages that became sections of the home page. Shared and indexed links to the
 * old addresses keep working.
 *
 * Redirects run before the middleware, and the same build serves the resume
 * host, where every path must stay the resume. So the rule skips that host.
 * The rest of the difference between the two hosts is in `src/middleware.ts`.
 */
const moved = (source: string, destination: string) => ({
  source,
  destination,
  permanent: true,
  missing: [{ type: 'host' as const, value: RESUME_HOST }],
});

const nextConfig: NextConfig = {
  redirects: async () => [
    moved('/work-experience', '/#experience'),
    moved('/projects/:path*', '/#projects'),
    moved('/contact', '/#contact'),
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'imagekit.io',
      },
      {
        protocol: 'https',
        hostname: 'i.pinimg.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.dribbble.com',
      },
      {
        protocol: 'https',
        hostname: 'i.postimg.cc',
      },
      {
        protocol: 'https',
        hostname: 'images-na.ssl-images-amazon.com',
      },
    ],
  },
};

export default nextConfig;
