import { githubConfig } from '@/config/Github';
import { getContributions } from '@/lib/github';

import Github from '../svgs/Github';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAYS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

/**
 * Square size and gap come from CSS variables set on the grid's box: 10px and
 * 3px from sm, 7px and 2px on phones, where the 686px desktop grid needed a
 * long swipe (owner). At the phone size it is about 500px: still a short
 * swipe on every phone, which the owner wants, but a third of the old one.
 */
const CELL = 'var(--cell)';
const GAP = 'var(--gap)';

/**
 * Contribution grid, rendered on the server.
 *
 * A hand-rolled 7-row grid of divs instead of `react-activity-calendar`: no
 * library, no client fetch, no theme-switch re-render, and it can use our own
 * tokens so it reads as part of the design system. Colours come from CSS vars
 * that flip with the theme for free.
 */
export async function GithubActivity() {
  const data = await getContributions(githubConfig.username);

  if (!data || data.days.length === 0) {
    // Degraded state. Two very different causes land here, so say which one it
    // is rather than showing a generic failure: a missing env var is a
    // deployment problem the visitor cannot help with, while a failed fetch is
    // transient and will resolve on the next revalidation.
    const missingToken = !process.env.GITHUB_TOKEN;

    return (
      <div className="border-border/70 rounded-lg border px-4 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-foreground text-sm">
            {missingToken
              ? 'Contribution history is off.'
              : 'GitHub activity could not be loaded.'}
          </p>
          <a
            href={`https://github.com/${githubConfig.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-brand font-mono text-xs transition-colors"
          >
            @{githubConfig.username}
          </a>
        </div>
        <p className="text-muted-foreground mt-2 text-[13px] leading-relaxed">
          {missingToken
            ? 'The graph needs a read only GitHub token on the server. Without one the profile link above is the whole story.'
            : 'GitHub did not answer. This resolves itself within the hour.'}
        </p>
      </div>
    );
  }

  // Pad the start so columns align to weekdays (weeks start Sunday).
  const firstDate = new Date(data.days[0].date);
  const leadingBlanks = firstDate.getUTCDay();

  const weeks: Array<
    Array<{ date: string; count: number; level: number } | null>
  > = [];
  let week: Array<(typeof weeks)[number][number]> = new Array(
    leadingBlanks,
  ).fill(null);

  for (const day of data.days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push(week);

  // Month labels sit above the first column of each month. They are absolutely
  // positioned and allowed to overflow to the right, because a fixed-width
  // cell clips "Nov" to an unreadable stub.
  const monthLabels: Array<{ index: number; label: string }> = [];
  let previousMonth = -1;
  let lastLabelIndex = -99;

  weeks.forEach((column, index) => {
    const firstReal = column.find(Boolean);
    if (!firstReal) return;

    const month = new Date(firstReal.date).getUTCMonth();
    if (month === previousMonth) return;
    // Leave room so boundary columns never crowd the previous label.
    if (index - lastLabelIndex < 4) return;

    monthLabels.push({ index, label: MONTHS[month] });
    previousMonth = month;
    lastLabelIndex = index;
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-foreground font-mono text-sm tabular-nums">
          {data.total.toLocaleString()} contributions
          <span className="text-muted-foreground"> in the last year</span>
        </p>
        <a
          href={`https://github.com/${githubConfig.username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-brand inline-flex min-h-11 items-center gap-1.5 font-mono text-[13px] transition-colors sm:min-h-0 lg:text-sm"
        >
          <Github className="size-3.5" />@{githubConfig.username}
        </a>
      </div>

      {/* The grid is 53 columns wide and cannot shrink. Contain the overflow
          HERE rather than letting it widen the page — a stray horizontal
          scrollbar on the whole document is the classic mobile bug.
          On phones the box is reversed, so it opens scrolled to its end and
          shows the most recent months first; swiping goes back in time. */}
      <div className="overflow-x-auto pb-1 [--cell:7px] [--gap:2px] max-sm:flex max-sm:flex-row-reverse sm:[--cell:10px] sm:[--gap:3px]">
        <div className="flex gap-2">
          {/* Weekday labels */}
          <div className="text-muted-foreground grid shrink-0 grid-rows-7 font-mono text-[8px] leading-[8px] sm:text-[10px] sm:leading-3">
            {WEEKDAYS.map((day, i) => (
              <span key={i}>{day}</span>
            ))}
          </div>

          <div>
            {/* Month labels */}
            <div
              className="text-muted-foreground relative mb-1 h-3 font-mono text-[10px]"
              style={{
                width: `calc(${weeks.length} * ${CELL} + ${weeks.length - 1} * ${GAP})`,
              }}
            >
              {monthLabels.map((entry) => (
                <span
                  key={entry.index}
                  className="absolute top-0 whitespace-nowrap"
                  style={{ left: `calc(${entry.index} * (${CELL} + ${GAP}))` }}
                >
                  {entry.label}
                </span>
              ))}
            </div>

            <div className="flex" style={{ gap: GAP }}>
              {weeks.map((column, columnIndex) => (
                <div
                  key={columnIndex}
                  className="grid grid-rows-7"
                  style={{ gap: GAP }}
                >
                  {column.map((day, dayIndex) => (
                    <span
                      key={dayIndex}
                      title={day ? `${day.count} on ${day.date}` : undefined}
                      className="data-[level='0']:bg-border/70 rounded-[2px] data-[level='1']:bg-[var(--contrib-1)] data-[level='2']:bg-[var(--contrib-2)] data-[level='3']:bg-[var(--contrib-3)] data-[level='4']:bg-[var(--contrib-4)]"
                      style={{ width: CELL, height: CELL }}
                      data-level={day?.level ?? 0}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
