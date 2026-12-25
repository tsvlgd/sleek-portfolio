'use client';

import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

const DAY = 86_400_000;

/** Read from the visitor's own clock, since it is their year that is ending. */
function measure() {
  const now = Date.now();
  const year = new Date(now).getFullYear();
  const left = new Date(year + 1, 0, 1).getTime() - now;
  // Full days still to come, so the last day of the year counts none.
  return { year, days: Math.floor(left / DAY), untilNext: left % DAY };
}

/**
 * The days left in this year and a nudge to use them: to start in the first
 * half, to hurry in the second. A soft light beats on the footer's rule once a
 * second, so the time going by is felt without a clock to read.
 *
 * It counts again when the next day falls due and when the visitor comes back
 * to the tab, so it moves on to the next year by itself.
 */
export function YearLeft() {
  const [now, setNow] = useState<ReturnType<typeof measure> | null>(null);

  useEffect(() => {
    let id = 0;
    const count = () => {
      window.clearTimeout(id);
      const next = measure();
      setNow(next);
      id = window.setTimeout(count, next.untilNext + 1000);
    };
    count();
    document.addEventListener('visibilitychange', count);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('visibilitychange', count);
    };
  }, []);

  const days = now?.days ?? 0;

  return (
    <div className="border-border relative border-t pt-4">
      <span
        aria-hidden="true"
        className="year-beat absolute inset-x-0 -top-px mx-auto h-px w-56"
      />

      {/* Holds its place until mounted, because server and visitor may not
          agree on the day. */}
      <p className={cn('text-center', !now && 'invisible')}>
        <span className="text-foreground block text-xl font-medium tracking-tight sm:text-2xl">
          {days === 0
            ? `The last day of ${now?.year ?? ''}`
            : `${days} ${days === 1 ? 'day' : 'days'} left in ${now?.year}`}
        </span>{' '}
        <span className="font-accent text-muted-foreground mt-0.5 block text-xl">
          {days > 182
            ? 'start what you keep putting off'
            : `you will not get ${days > 1 ? 'them' : 'it'} back`}
        </span>
      </p>
    </div>
  );
}
