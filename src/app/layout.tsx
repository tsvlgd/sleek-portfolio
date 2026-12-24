import UmamiAnalytics from '@/components/analytics/UmamiAnalytics';
import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';
import { ScrollTopButton } from '@/components/common/ScrollTopButton';
import { SmoothScroll } from '@/components/common/SmoothScroll';
import { SpotlightProvider } from '@/components/common/SpotlightProvider';
import { ThemeProvider } from '@/components/common/ThemeProviders';
import { TrailingCat } from '@/components/common/TrailingCat';
import { generateMetadata as getMetadata } from '@/config/Meta';
import { Instrument_Serif, Inter, JetBrains_Mono } from 'next/font/google';

import './globals.css';

/**
 * Latin subset woff2 for both families. The previous setup shipped two TrueType
 * files totalling 264 KB with no unicode range, so every visitor downloaded
 * that to read one column.
 */
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

// A real italic for the few plain lines set in it. Not preloaded: it is used
// below the fold only.
const interItalic = Inter({
  subsets: ['latin'],
  style: 'italic',
  display: 'swap',
  preload: false,
  variable: '--font-inter-italic',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains',
});

/** The hero's accent phrase only: a thin italic, set in `--ember`. */
const instrument = Instrument_Serif({
  weight: '400',
  style: 'italic',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-instrument',
});

export const metadata = getMetadata('/');

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${interItalic.variable} ${jetbrains.variable} ${instrument.variable} font-sans antialiased`}
      >
        <a
          href="#main"
          className="bg-background text-foreground sr-only rounded-full border px-4 py-2 text-sm focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[100]"
        >
          Skip to content
        </a>

        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* Quiet blueprint field behind everything. Fixed and transform only,
              so it never repaints during a scroll. */}
          <div aria-hidden="true" className="field" />

          <SpotlightProvider />

          <SmoothScroll>
            <Header />
            <main id="main" className="overflow-x-clip">
              {children}
            </main>
            <Footer />
            <ScrollTopButton />
          </SmoothScroll>

          <TrailingCat />
        </ThemeProvider>

        <UmamiAnalytics />
      </body>
    </html>
  );
}
