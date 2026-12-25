'use client';

import { type Agent, agents, defaultAgent } from '@/config/Agents';
import { experiences } from '@/config/Experience';
import { heroConfig, socialLinks } from '@/config/Hero';
import { resolveHref } from '@/config/Hosts';
import { navItemsForHost } from '@/config/Navbar';
import { projectHref, projects } from '@/config/Projects';
import { type Reply, knows, replyTo, suggestions } from '@/lib/agentReplies';
import type { CommandBarRequest } from '@/lib/commandBar';
import { goTo } from '@/lib/goTo';
import { useResumeHost } from '@/lib/useResumeHost';
import { cn } from '@/lib/utils';
import { Command } from 'cmdk';
import {
  ArrowUpRight,
  ChevronsUpDown,
  CornerDownLeft,
  Hash,
  type LucideIcon,
  Mail,
  MessageCircle,
  Search,
  SunMoon,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { usePathname, useRouter } from 'next/navigation';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';

import { AgentMark } from './AgentMark';
import { useScroll } from './SmoothScroll';

type Entry = {
  id: string;
  label: string;
  hint: string;
  /** Other words a visitor might type for it. */
  words?: string;
  icon: LucideIcon;
  href?: string;
  run?: () => void;
};

type Line = { id: number; agent: Agent; said: string; reply: Reply };

const order = Object.keys(agents) as Agent[];

/** Projects with an address of their own; the rest are found under Projects. */
const linked = projects.filter((project) => project.live ?? project.github);
const unlinked = projects.filter((project) => !linked.includes(project));

/** One entry per destination, so no two rows lead to the same spot. */
const places: Omit<Entry, 'icon' | 'id'>[] = [
  {
    label: 'Home',
    href: '/',
    hint: 'top',
    words: 'start hero main top back beginning homepage landing',
  },
  { label: 'About', href: '/#about', hint: 'section', words: 'bio me who' },
  {
    label: 'Experience',
    href: '/#experience',
    hint: 'section',
    words: `work jobs career roles history ${experiences.map((job) => job.company).join(' ')}`,
  },
  {
    label: 'Projects',
    href: '/#projects',
    hint: 'section',
    words: `built portfolio products list catalogue ${unlinked.map((project) => project.title).join(' ')}`,
  },
  { label: 'Stack', href: '/#stack', hint: 'section', words: 'tech tools' },
  {
    label: 'GitHub activity',
    href: '/#github',
    hint: 'section',
    words: 'commits contributions',
  },
  {
    label: 'Contact',
    href: '/#contact',
    hint: 'section',
    words:
      'hire talk reach touch message form write email mail bottom footer end',
  },
  {
    label: 'Resume',
    href: '/resume',
    hint: 'page',
    words: 'cv pdf download curriculum',
  },
];

/** "take me to the projects section please" reads "projects". */
function strip(line: string) {
  return line
    .trim()
    .toLowerCase()
    .replace(/^(please|can you|could you)\s+/, '')
    .replace(
      /^(go ?to|take me to|bring me to|jump to|navigate to|open|show me|show|visit|where is|go)\s+/,
      '',
    )
    .replace(/^(the|your|his|me)\s+/, '')
    .replace(/\s+(section|page|please)$/, '');
}

/** Every typed word must begin a word of the entry; better matches first. */
function score(entry: Entry, query: string) {
  const label = entry.label.toLowerCase();
  if (label === query) return 100;
  if (label.startsWith(query)) return 80;
  const own = label.split(/\s+/);
  const all = [...own, ...(entry.words ?? '').toLowerCase().split(/\s+/)];
  const typed = query.split(/\s+/).filter(Boolean);
  if (!typed.length) return 0;
  if (typed.every((t) => own.some((w) => w.startsWith(t)))) return 60;
  if (typed.every((t) => all.some((w) => w.startsWith(t)))) return 40;
  return query.length > 2 && label.includes(query) ? 20 : 0;
}

/** A reply that types itself out, after a pause the length of a thought. */
function Typed({ text, wait }: { text: string; wait: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(text.length);
      return;
    }
    let id = 0;
    const type = (n: number) => {
      setShown(n);
      if (n < text.length) id = window.setTimeout(type, 16, n + 1);
    };
    id = window.setTimeout(type, wait, 1);
    return () => clearTimeout(id);
  }, [text, wait]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {shown === 0 ? (
          <span className="animate-pulse">…</span>
        ) : (
          text.slice(0, shown)
        )}
      </span>
    </>
  );
}

const keycap =
  'bg-foreground/[0.07] text-muted-foreground rounded px-1.5 text-xs leading-5';
const groupStyle =
  '[&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:font-accent [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-lg [&_[cmdk-group-heading]]:leading-none';
const itemStyle =
  'text-foreground/80 data-[selected=true]:bg-foreground/[0.07] dark:data-[selected=true]:bg-foreground/10 data-[selected=true]:text-foreground flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-3 text-[15px]';

/**
 * The command bar: one field that takes a visitor anywhere on the site, and
 * lets them talk to the three agents from About.
 *
 * Open it with Ctrl or Cmd K, or with `/`; Shift and `/` opens it on the list
 * of agents (the header owns the keys). Enter follows the highlighted row. A
 * line that names no place is said to the current agent, whose scripted answer
 * can switch the theme or offer a place to go, which Enter then follows. Typing `/` first in the
 * field lists the agents again.
 *
 * Mounted only while open, and loaded after the page, so none of it weighs on
 * the first paint.
 */
export function CommandPalette({
  request,
  onClose,
}: {
  request: CommandBarRequest;
  onClose: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { scrollToId, scrollToTop } = useScroll();
  const { resolvedTheme, setTheme } = useTheme();
  const onResumeHost = useResumeHost();

  const overlay = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const [agent, setAgent] = useState<Agent>(request.agent ?? defaultAgent);
  const [query, setQuery] = useState(request.pickAgent ? '/' : '');
  const [selected, setSelected] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [copied, setCopied] = useState(false);

  const picking = query.startsWith('/');

  // Escape steps back out of the agent list first, then closes. Focus returns
  // to whatever opened the bar.
  const latest = useRef({ picking, onClose });
  useEffect(() => {
    latest.current = { picking, onClose };
  });
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (latest.current.picking) setQuery('');
        else latest.current.onClose();
      }
      // The field is the only stop: arrows move through the list, and Tab must
      // not walk into the page behind.
      if (event.key === 'Tab') {
        event.preventDefault();
        input.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      opener?.focus({ preventScroll: true });
    };
  }, []);

  // Only the bar's own lists scroll; the blurred page behind stays put.
  useEffect(() => {
    const node = overlay.current;
    if (!node) return;
    const hold = (event: Event) => {
      const area = (event.target as Element).closest?.('[data-scroll]');
      if (!area || area.scrollHeight <= area.clientHeight)
        event.preventDefault();
    };
    node.addEventListener('wheel', hold, { passive: false });
    node.addEventListener('touchmove', hold, { passive: false });
    return () => {
      node.removeEventListener('wheel', hold);
      node.removeEventListener('touchmove', hold);
    };
  }, []);

  const entries = useMemo<Entry[]>(
    () => [
      ...places.map((place) => ({
        ...place,
        id: `go ${place.href}`,
        icon: Hash,
      })),
      ...linked.map((project) => ({
        id: `project ${project.slug}`,
        label: project.title,
        hint:
          project.status === 'live'
            ? 'live'
            : project.live
              ? 'website'
              : 'code',
        words: project.stack.join(' '),
        icon: ArrowUpRight,
        href: projectHref(project),
      })),
      ...socialLinks
        .filter((link) => link.href.startsWith('http'))
        .map((link) => ({
          id: `link ${link.href}`,
          label: `${link.name === 'Twitter' ? 'X' : link.name} profile`,
          hint: 'new tab',
          words: link.name,
          icon: ArrowUpRight,
          href: link.href,
        })),
      {
        id: 'action theme',
        label: `Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`,
        hint: 'action',
        words: 'theme colour color dark light toggle',
        icon: SunMoon,
        run: () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark'),
      },
      {
        id: 'action email',
        label: copied ? 'Copied' : 'Copy email address',
        hint: heroConfig.email,
        words: 'mail contact',
        icon: Mail,
        run: () => {
          navigator.clipboard
            .writeText(heroConfig.email)
            .then(() => setCopied(true))
            .catch(() => {
              window.location.href = `mailto:${heroConfig.email}`;
            });
        },
      },
    ],
    [resolvedTheme, setTheme, copied],
  );

  // The header's own list, minus the resume for someone already reading it.
  const jumps = navItemsForHost(onResumeHost || pathname === '/resume').flatMap(
    (item) => entries.find((entry) => entry.href === item.href) ?? [],
  );

  const line = strip(query);
  const said = query.trim();
  const before = lines.at(-1)?.reply;
  const offered = before?.to
    ? entries.find((entry) => entry.href === before.to)
    : undefined;

  // A whole sentence that names one place: "take me back home".
  const heading = useMemo(
    () =>
      goTo(
        said,
        entries
          .filter((entry) => entry.href)
          .map((entry) => ({
            ...entry,
            // A project's tools are a question for the agent, not a place.
            also: entry.id.startsWith('project') ? '' : entry.words,
          })),
      ),
    [entries, said],
  );
  const understood = knows(said, before);
  const target = picking
    ? undefined
    : heading.there ||
        (/^(yes|yeah|yep|sure|ok(ay)?|go|go ahead)$/i.test(said) &&
          !before?.next)
      ? offered
      : heading.sure || !understood
        ? heading.place && entries.find(({ id }) => id === heading.place?.id)
        : undefined;

  const found = useMemo(() => {
    if (!line || picking) return [];
    const matches = entries
      .map((entry) => ({ entry, rank: score(entry, line) }))
      .filter(({ entry, rank }) => rank > 0 && entry !== target)
      .sort((a, b) => b.rank - a.rank)
      .map(({ entry }) => entry);
    return target ? [target, ...matches] : matches;
  }, [entries, line, picking, target]);

  // Something said rather than searched for: a greeting or a question. It goes
  // to the agent first, unless it asks to be taken somewhere or is exactly the
  // name of a place.
  const isTalk =
    !(target && (heading.sure || !understood)) &&
    (said.endsWith('?') ||
      (understood &&
        !(found[0] && !found[0].run && score(found[0], line) >= 60)));

  // After an answer, the questions that follow from it; else the openers.
  const openers = before?.next ?? suggestions;

  const listed = order.filter((id) =>
    agents[id].name.toLowerCase().startsWith(query.slice(1).toLowerCase()),
  );
  const firstId = picking
    ? listed[0]
      ? `agent ${query === '/' ? agent : listed[0]}`
      : ''
    : said
      ? isTalk || !found[0]
        ? 'ask'
        : found[0].id
      : offered
        ? `offer ${offered.id}`
        : `say ${openers[0]}`;
  useEffect(() => setSelected(firstId), [firstId, query]);

  const follow = (entry: Entry) => {
    if (entry.run) {
      entry.run();
      setQuery('');
      input.current?.focus();
      return;
    }
    const href = resolveHref(entry.href ?? '/', onResumeHost);
    onClose();
    if (!href.startsWith('/')) {
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }
    // Already on the page: glide there, also when the address would not change.
    if (pathname === '/' && href === '/') {
      window.history.pushState(null, '', '/');
      scrollToTop();
    } else if (pathname === '/' && href.startsWith('/#')) {
      window.history.pushState(null, '', href);
      scrollToId(href.slice(2));
    } else router.push(href);
  };

  const copyEmail = () =>
    navigator.clipboard
      .writeText(heroConfig.email)
      .then(() => setCopied(true))
      .catch(() => {
        window.location.href = `mailto:${heroConfig.email}`;
      });

  const say = (words: string) => {
    if (!words) return;
    const near = heading.guess;
    const reply: Reply =
      words === said && !understood && near
        ? {
            text: `I only caught part of that. Did you mean ${near.label}?`,
            to: near.href,
          }
        : replyTo(words, agent, before);
    if (reply.act === 'copy') void copyEmail();
    else if (reply.act)
      setTheme(
        reply.act === 'toggle'
          ? resolvedTheme === 'dark'
            ? 'light'
            : 'dark'
          : reply.act,
      );
    setLines((all) => [
      ...all.slice(-7),
      { id: (all.at(-1)?.id ?? 0) + 1, agent, said: words, reply },
    ]);
    setQuery('');
    input.current?.focus();
  };

  const choose = (id: Agent) => {
    setAgent(id);
    setQuery('');
    input.current?.focus();
  };

  const onType = (value: string) => {
    // "/deepseek hello" picks the agent and keeps the rest of the line.
    const named = /^\/(\w+)\s(.*)$/.exec(value);
    const id = named && order.find((one) => one === named[1].toLowerCase());
    if (named && id) {
      setAgent(id);
      setQuery(named[2]);
    } else setQuery(value);
  };

  useEffect(() => {
    const node = log.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
    // The reply grows as it types itself out.
    const observer = new ResizeObserver(() => {
      node.scrollTop = node.scrollHeight;
    });
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, [lines.length]);

  const row = (entry: Entry, id = entry.id, label = entry.label) => (
    <Command.Item
      key={id}
      value={id}
      onSelect={() => follow(entry)}
      className={itemStyle}
    >
      <entry.icon
        className="text-muted-foreground size-4 shrink-0"
        aria-hidden="true"
      />
      <span className="truncate">{label}</span>
      <span className="type-note text-muted-foreground ml-auto shrink-0">
        {entry.hint}
      </span>
    </Command.Item>
  );

  const askRow = said ? (
    <Command.Item
      key="ask"
      value="ask"
      onSelect={() => say(said)}
      className={itemStyle}
    >
      <MessageCircle
        className="text-muted-foreground size-4 shrink-0"
        aria-hidden="true"
      />
      <span className="truncate">
        Say “{said}” to {agents[agent].name}
      </span>
    </Command.Item>
  ) : null;

  return (
    <div
      ref={overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Command bar"
      data-lenis-prevent=""
      className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[max(4.5rem,13vh)]"
    >
      <button
        aria-label="Close command bar"
        tabIndex={-1}
        onClick={onClose}
        className="bg-background/50 absolute inset-0 transition-opacity duration-300 starting:opacity-0"
      />
      <Command
        label="Command bar"
        shouldFilter={false}
        value={selected}
        onValueChange={setSelected}
        loop
        className="glass relative w-full max-w-2xl rounded-2xl transition-[opacity,scale,translate] duration-300 starting:-translate-y-2 starting:scale-[0.98] starting:opacity-0"
      >
        <div className="flex items-center gap-3 px-4">
          <Search
            className="text-muted-foreground size-5 shrink-0"
            aria-hidden="true"
          />
          <Command.Input
            ref={input}
            autoFocus
            value={query}
            onValueChange={onType}
            placeholder="Go anywhere, ask anything"
            className="placeholder:text-muted-foreground h-16 w-full min-w-0 bg-transparent text-lg outline-none"
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={onClose}
            className={cn(
              keycap,
              'hover:text-foreground cursor-pointer px-2 py-1',
            )}
            aria-label="Close"
          >
            Esc
          </button>
        </div>

        <div className="border-border relative flex min-h-12 items-center justify-between gap-3 border-t px-4 text-sm">
          <button
            type="button"
            tabIndex={-1}
            aria-label={`Talking to ${agents[agent].name}. Change agent`}
            onClick={() => {
              setQuery(picking ? '' : '/');
              input.current?.focus();
            }}
            className="hover:bg-foreground/5 -ml-2 flex min-h-9 items-center gap-2 rounded-lg px-2 transition-colors"
          >
            <span className="text-muted-foreground">Agent</span>
            <AgentMark
              agent={agent}
              className={cn('size-4', agents[agent].tint)}
            />
            <span>{agents[agent].name}</span>
            <ChevronsUpDown
              className="text-muted-foreground size-3.5"
              aria-hidden="true"
            />
          </button>
          <span className="type-note text-muted-foreground flex items-center gap-1.5 max-sm:hidden">
            <kbd className={keycap}>/</kbd> switch agent
            <kbd className={cn(keycap, 'ml-3 py-1')}>
              <CornerDownLeft className="size-3" aria-label="Enter" />
            </kbd>
            go
          </span>
        </div>

        {lines.length ? (
          <div
            ref={log}
            data-scroll=""
            aria-live="polite"
            className="border-border quiet-scroll max-h-[min(20rem,38vh)] overflow-y-auto overscroll-contain border-t px-4"
          >
            <div className="space-y-2.5 py-3">
              {lines.map((one) => (
                <Fragment key={one.id}>
                  <p className="bg-foreground/10 ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm px-3 py-1.5 text-sm leading-snug break-words">
                    {one.said}
                  </p>
                  {[
                    { agent: one.agent, text: one.reply.text },
                    ...(one.reply.then ?? []),
                  ].map((turn, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <AgentMark
                        agent={turn.agent}
                        className={cn(
                          'mt-1.5 size-4 shrink-0',
                          agents[turn.agent].tint,
                        )}
                      />
                      <p className="border-border max-w-[85%] rounded-2xl rounded-bl-sm border px-3 py-1.5 text-sm leading-snug">
                        <Typed
                          text={turn.text}
                          wait={
                            (turn.agent === 'deepseek' ? 900 : 350) + i * 1500
                          }
                        />
                      </p>
                    </div>
                  ))}
                </Fragment>
              ))}
            </div>
          </div>
        ) : null}

        <Command.List
          data-scroll=""
          className={cn(
            'overscroll-contain p-1.5',
            picking
              ? 'border-border bg-background absolute top-[7.25rem] left-3 z-10 w-72 max-w-[calc(100%-1.5rem)] rounded-xl border shadow-[0_18px_40px_-20px_rgb(0_0_0/0.28)] dark:bg-[color-mix(in_oklab,var(--background),var(--foreground)_8%)] dark:shadow-[0_18px_40px_-16px_rgb(0_0_0/0.6)]'
              : cn(
                  'quiet-scroll border-border overflow-y-auto border-t',
                  // Once a chat is open the list gives it room.
                  lines.length
                    ? 'max-h-[min(14rem,28vh)]'
                    : 'max-h-[min(24rem,44vh)]',
                ),
          )}
        >
          {picking ? (
            <>
              {listed.map((id) => (
                <Command.Item
                  key={id}
                  value={`agent ${id}`}
                  onSelect={() => choose(id)}
                  className={cn(itemStyle, 'py-2')}
                >
                  <AgentMark
                    agent={id}
                    className={cn('size-5 shrink-0', agents[id].tint)}
                  />
                  <span>
                    <span className="block leading-5">{agents[id].name}</span>
                    <span className="type-note text-muted-foreground block">
                      {agents[id].does}
                    </span>
                  </span>
                </Command.Item>
              ))}
              {listed.length ? null : (
                <p className="text-muted-foreground px-3 py-2 text-sm">
                  Try Claude, OpenCode or DeepSeek.
                </p>
              )}
            </>
          ) : said ? (
            <>
              {isTalk ? askRow : null}
              {found.map((entry) => row(entry))}
              {isTalk ? null : askRow}
            </>
          ) : (
            <>
              {offered
                ? row(
                    offered,
                    `offer ${offered.id}`,
                    offered.href === '/#contact'
                      ? 'Write to Mehfooj'
                      : offered.id.startsWith('project')
                        ? `Open ${offered.label}`
                        : `Take me to ${offered.label}`,
                  )
                : null}
              {/* The sections in one row, so the bar reads as a way around the
                  site and not only as a chat (owner). It steps aside once a
                  chat is open; typing a name still finds them. */}
              {lines.length ? null : (
                <Command.Group
                  heading="Go to"
                  className={cn(
                    groupStyle,
                    '[&_[cmdk-group-items]]:flex [&_[cmdk-group-items]]:flex-wrap [&_[cmdk-group-items]]:gap-1.5 [&_[cmdk-group-items]]:px-3 [&_[cmdk-group-items]]:pt-1 [&_[cmdk-group-items]]:pb-1',
                  )}
                >
                  {jumps.map((entry) => (
                    <Command.Item
                      key={entry.id}
                      value={entry.id}
                      onSelect={() => follow(entry)}
                      className="border-border text-foreground/80 data-[selected=true]:border-foreground/30 data-[selected=true]:bg-foreground/[0.07] dark:data-[selected=true]:bg-foreground/10 data-[selected=true]:text-foreground flex min-h-9 cursor-pointer items-center rounded-lg border px-3 text-sm transition-colors max-sm:min-h-11"
                    >
                      {entry.label === 'GitHub activity'
                        ? 'GitHub'
                        : entry.label}
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
              <Command.Group
                heading={`Ask ${agents[agent].name}`}
                className={groupStyle}
              >
                {openers.map((words) => (
                  <Command.Item
                    key={words}
                    value={`say ${words}`}
                    onSelect={() => say(words)}
                    className={itemStyle}
                  >
                    <MessageCircle
                      className="text-muted-foreground size-4 shrink-0"
                      aria-hidden="true"
                    />
                    {words}
                  </Command.Item>
                ))}
              </Command.Group>
              {lines.length ? null : (
                <Command.Group heading="Do" className={groupStyle}>
                  {entries
                    .filter((entry) => entry.run)
                    .map((entry) => row(entry))}
                </Command.Group>
              )}
            </>
          )}
        </Command.List>

        {lines.length ? (
          <p className="type-note text-muted-foreground border-border border-t px-4 py-2">
            Playful scripted replies, not the real models.
          </p>
        ) : null}
      </Command>
    </div>
  );
}
