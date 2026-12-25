import { roleSummary } from '@/config/About';
import { heroConfig } from '@/config/Hero';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * The share card shown when a page of the site is posted on LinkedIn, X,
 * WhatsApp or Slack.
 *
 * Rendered from the content config at build time, so the card can never show
 * stale or foreign content. The previous cards were static PNGs inherited from
 * the template this site started from, and carried its original author's name,
 * projects and company.
 *
 * Server only: reads the portrait from disk.
 */

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = 'image/png';

const INK = '#f5f5f5';
const MUTED = '#9a9a9a';
const GROUND = '#0b0b0b';
const LINE = 'rgba(255,255,255,0.06)';

async function portraitDataUri(): Promise<string> {
  const file = await readFile(
    path.join(process.cwd(), 'public', heroConfig.avatar),
  );
  return `data:image/png;base64,${file.toString('base64')}`;
}

async function renderShareCard({
  eyebrow,
  title,
  subtitle,
}: {
  /** Small label above the title: the page name. The home card has none. */
  eyebrow?: string;
  title: string;
  subtitle: string;
}) {
  const portrait = await portraitDataUri();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: GROUND,
          backgroundImage: `linear-gradient(to right, ${LINE} 1px, transparent 1px), linear-gradient(to bottom, ${LINE} 1px, transparent 1px)`,
          backgroundSize: '56px 56px',
          color: INK,
          padding: '72px 80px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: 760,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {eyebrow ? (
              <div
                style={{
                  marginBottom: 28,
                  fontSize: 22,
                  letterSpacing: 4,
                  textTransform: 'uppercase',
                  color: MUTED,
                }}
              >
                {eyebrow}
              </div>
            ) : null}
            <div
              style={{
                fontSize: title.length > 28 ? 64 : 80,
                fontWeight: 700,
                letterSpacing: -2,
                lineHeight: 1.05,
              }}
            >
              {title}
            </div>
            <div
              style={{
                marginTop: 28,
                fontSize: 30,
                lineHeight: 1.4,
                color: MUTED,
              }}
            >
              {subtitle}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              fontSize: 24,
              color: MUTED,
            }}
          >
            <div style={{ display: 'flex', color: INK, fontWeight: 600 }}>
              {heroConfig.name}
            </div>
            <div style={{ display: 'flex', margin: '0 16px' }}>·</div>
            <div style={{ display: 'flex' }}>mehfooj.dev</div>
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img only */}
        <img
          src={portrait}
          alt=""
          width={340}
          height={347}
          style={{
            position: 'absolute',
            right: 72,
            bottom: 0,
          }}
        />
      </div>
    ),
    { ...ogSize },
  );
}

/** The site wide card: the name and the one line positioning. */
export function renderPersonCard(eyebrow?: string) {
  return renderShareCard({
    eyebrow,
    title: heroConfig.name,
    subtitle: roleSummary,
  });
}
