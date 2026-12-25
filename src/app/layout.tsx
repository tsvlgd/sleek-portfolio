import UmamiAnalytics from '@/components/analytics/UmamiAnalytics';
import { FieldLight } from '@/components/common/FieldLight';
import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';
import { ScrollTopButton } from '@/components/common/ScrollTopButton';
import { SmoothScroll } from '@/components/common/SmoothScroll';
import { ThemeProvider } from '@/components/common/ThemeProviders';
import { TrailingCat } from '@/components/common/TrailingCat';
import { generateMetadata as getMetadata } from '@/config/Meta';
import { Instrument_Serif, Inter, JetBrains_Mono } from 'next/font/google';

import './globals.css';

/** The reading voice, Latin subset. Everything that is not an accent. */
const inter = Inter({
  subsets: ['latin'],
  display: 'fallback',
  variable: '--font-inter',
});

// A real italic for the few plain lines set in it. Not preloaded: it is used
// below the fold only.
const interItalic = Inter({
  subsets: ['latin'],
  style: 'italic',
  display: 'fallback',
  preload: false,
  variable: '--font-inter-italic',
});

/** The accent voice: the hero's phrase, section names and group names. */
const instrument = Instrument_Serif({
  weight: '400',
  style: 'italic',
  subsets: ['latin'],
  display: 'fallback',
  variable: '--font-instrument',
});

/** The caret beside the name in the header, and nothing else. */
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  display: 'fallback',
  preload: false,
  variable: '--font-jetbrains',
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
        className={`${inter.variable} ${interItalic.variable} ${instrument.variable} ${jetbrains.variable} font-sans antialiased`}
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
          <FieldLight />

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
