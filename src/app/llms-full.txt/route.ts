import { buildLlmsFullTxt } from '@/lib/llms';

// Built at build time from the content config, so it is a static file in
// practice and always matches what the pages say.
export const dynamic = 'force-static';

export function GET() {
  return new Response(buildLlmsFullTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
