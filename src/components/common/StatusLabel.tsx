import { cn } from '@/lib/utils';

export type Status = 'live' | 'active' | 'building' | 'wip' | 'current';

/**
 * One status language for the whole site.
 *
 * Previously a project row used a dot plus a mono label, the home experience
 * list used a filled green pill, and the case study header printed the raw
 * lowercase value. Three treatments for the same idea made the pages look like
 * they came from different sites.
 *
 * Green is reserved for something that is genuinely live or current. Brand
 * marks work that is ongoing. Building pulses; wip is a hollow dot. The label
 * carries the meaning, the dot only reinforces it.
 */
const STATUS: Record<Status, { label: string; dot: string }> = {
  live: { label: 'Live', dot: 'bg-emerald-500' },
  active: { label: 'Active', dot: 'bg-brand' },
  building: { label: 'Building', dot: 'breathe bg-foreground/70' },
  wip: { label: 'Wip', dot: 'border border-muted-foreground/60' },
  current: { label: 'Current', dot: 'bg-emerald-500' },
};

export function StatusLabel({
  status,
  dotOnly = false,
  className,
}: {
  status: Status;
  /** For dense lists: the dot alone, with the word kept for screen readers. */
  dotOnly?: boolean;
  className?: string;
}) {
  const config = STATUS[status];

  return (
    <span
      className={cn(
        'text-muted-foreground inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.12em] uppercase',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-1.5 rounded-full', config.dot)}
      />
      {dotOnly ? <span className="sr-only">{config.label}</span> : config.label}
    </span>
  );
}
