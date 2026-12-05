'use client';

import { useEffect, useState } from 'react';

/** Local time in New Delhi, so a visitor knows when a reply is likely. */
export function DelhiClock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());
    setTime(format());
    const id = window.setInterval(() => setTime(format()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Rendered after mount only, so server and client never disagree on the minute.
  return (
    <span className="font-mono text-[11px] tabular-nums">
      {time ? `New Delhi ${time} IST` : 'New Delhi'}
    </span>
  );
}
