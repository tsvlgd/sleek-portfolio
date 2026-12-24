'use client';

import { type Agent, agents } from '@/config/Agents';
import { openCommandBar } from '@/lib/commandBar';
import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';

import { AgentMark } from '../common/AgentMark';

/**
 * Three coding agents that drift, chat and bicker beside the About line
 * (owner, 2026-12-24: the calm grey look, with a fight in it, floating through
 * the whole space).
 *
 * Quiet by default, in the site's greys. The newest line is bright, the one
 * before it is dimmed. Twice per loop two agents charge at each other, clash in
 * a burst and answer back, and twice everyone goes quiet and swaps sides.
 *
 * Each agent keeps to its own height, so nobody floats across a bubble, and
 * roams sideways: over the full width while silent, over its own half while it
 * has something to say, so its bubble always has room.
 *
 * Pointing at an agent, focusing it or tapping it stops it there, draws a ring
 * around it in its own colour, plays its small move, says what it does and
 * holds the chat until the visitor moves on. A mouse that rests until the ring
 * is full opens the command bar with that agent, and so does a click.
 *
 * They can also be dragged and thrown inside their space. The others make way,
 * and once let go an agent drifts back to its own height on the same spring.
 *
 * Runs only while it is on screen. With reduced motion the agents stand still
 * and cannot be dragged; pointing still works. The chatter is hidden from screen readers; each
 * agent is a button whose name says what it does.
 */

/** Where each one starts, where its card opens, and its small move. */
const parts = {
  opencode: {
    home: 'top-0.5 left-1',
    card: 'top-full pt-2.5',
    // Turns over like a card; the mark is the same from behind.
    move: 'transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
    moved: '[transform:rotateY(180deg)]',
  },
  claude: {
    home: 'top-[3.375rem] right-1',
    card: 'top-full pt-2.5',
    move: 'transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
    moved: '[transform:rotate(180deg)]',
  },
  deepseek: {
    home: 'top-[6.625rem] left-1',
    card: 'bottom-full pb-2.5',
    move: '',
    moved: 'agent-dive',
  },
} as const;

type Side = 'left' | 'right';
const order = Object.keys(agents) as Agent[];

/**
 * One beat: a single line, two agents clashing and both answering, or a quiet
 * moment (no lines) in which they change sides. `sides` is the half each agent
 * speaks from; it only changes across a quiet beat, when no bubble is open.
 */
type Beat = {
  clash?: true;
  lines: Partial<Record<Agent, string>>;
  sides: Record<Agent, Side>;
};

const first: Beat['sides'] = {
  opencode: 'left',
  claude: 'right',
  deepseek: 'left',
};
const second: Beat['sides'] = {
  opencode: 'right',
  claude: 'left',
  deepseek: 'right',
};

/** Replaced where it is shown, by the words that fit the device. */
const INVITE = 'Press / to ask us.';

const script: Beat[] = [
  { sides: first, lines: { opencode: 'I can ship this today.' } },
  { sides: first, lines: { claude: 'Tests first.' } },
  {
    sides: first,
    clash: true,
    lines: { opencode: 'It works!', claude: 'Read the diff!' },
  },
  { sides: first, lines: { deepseek: 'Both, please.' } },
  // Said to the visitor: how they learn that the command bar exists.
  { sides: first, lines: { claude: INVITE } },
  { sides: second, lines: {} },
  { sides: second, lines: { claude: 'I have a plan.' } },
  { sides: second, lines: { deepseek: 'I have a faster one.' } },
  {
    sides: second,
    clash: true,
    lines: { claude: 'Plan first!', deepseek: 'Just try it!' },
  },
  { sides: second, lines: { opencode: 'All tests pass.' } },
  { sides: second, lines: { claude: 'Now we ship.' } },
  { sides: first, lines: {} },
];

const BEAT_MS = 2500;
const QUIET_MS = 3200;
const CLASH_MS = 1900;
/** Share of the clash at which the two touch. */
const IMPACT = 0.4;

const at = (step: number) => script[(step + script.length) % script.length];
const isQuiet = (beat: Beat) => Object.keys(beat.lines).length === 0;

/**
 * Bubbles grow out of the agent's icon and draw back into it. They leave
 * faster than they arrive, so two lines never sit on top of each other.
 */
const bubble =
  'bg-background border-border text-foreground rounded-2xl border px-3 text-[13px] leading-[1.4] whitespace-nowrap transition-[opacity,scale,translate] ease-[cubic-bezier(0.22,1,0.36,1)]';
/** A mouse resting on an agent this long opens the chat: the ring's own time. */
const REST_MS = 1100;

const shown = 'scale-100 translate-x-0 duration-700';
const hidden = 'scale-[0.6] opacity-0 duration-300';

type Body = { x: number; y: number; vx: number; vy: number };

/** A drag in progress: where the agent was grabbed and where it should be. */
type Drag = {
  id: Agent;
  fromX: number;
  fromY: number;
  x: number;
  y: number;
  scale: number;
  moved: boolean;
};

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

export function AgentChat({ className }: { className?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const spark = useRef<SVGSVGElement>(null);
  const seats = useRef<Partial<Record<Agent, HTMLDivElement | null>>>({});
  const discs = useRef<Partial<Record<Agent, HTMLSpanElement | null>>>({});
  /** Offset of each agent from its home seat, kept across pauses. */
  const bodies = useRef<Record<Agent, Body>>({
    opencode: { x: 0, y: 0, vx: 0, vy: 0 },
    claude: { x: 0, y: 0, vx: 0, vy: 0 },
    deepseek: { x: 0, y: 0, vx: 0, vy: 0 },
  });
  const clock = useRef(0);
  const drag = useRef<Drag | null>(null);
  /** The click that ends a drag must not count as a tap. */
  const dragged = useRef(false);
  /** A finger's first tap shows the card, the second opens the chat. */
  const opens = useRef(true);
  /** Counts down while the mouse rests on an agent and its ring fills. */
  const countdown = useRef(0);
  /** After it opened, or after a throw, the mouse has to leave first. */
  const spent = useRef(false);
  const [running, setRunning] = useState(false);
  // Starts on the second beat, so the first render already shows an exchange.
  const [step, setStep] = useState(1);
  const [picked, setPicked] = useState<Agent | null>(null);
  const [dragging, setDragging] = useState(false);

  const beat = at(step);
  const before = at(step - 1);

  /** What the drift loop reads each frame, without restarting it. */
  const live = useRef({ step, picked });
  useEffect(() => {
    live.current = { step, picked };
  }, [step, picked]);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const update = () => setRunning(visible && !still.matches);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      update();
    });
    observer.observe(node);
    still.addEventListener('change', update);
    return () => {
      observer.disconnect();
      still.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!running || picked) return;
    const id = setTimeout(
      () => setStep((s) => (s + 1) % script.length),
      beat.clash ? CLASH_MS + 1500 : isQuiet(beat) ? QUIET_MS : BEAT_MS,
    );
    return () => clearTimeout(id);
  }, [running, picked, step, beat]);

  // The drift: every agent follows a slow wandering point on a soft spring, so
  // a change of sides is one long glide and nothing ever starts with a jerk.
  useEffect(() => {
    const node = stage.current;
    if (!running || !node) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      clock.current += dt;
      const t = clock.current;
      const width = node.clientWidth;
      const { step: s, picked: held } = live.current;
      const current = at(s);
      const next = at(s + 1);

      order.forEach((id, i) => {
        const seat = seats.current[id];
        if (!seat) return;
        const body = bodies.current[id];
        const clashing = current.clash && current.lines[id] !== undefined;
        const grip = drag.current;
        if (grip?.moved && grip.id === id) {
          // Follows the pointer closely, and keeps its speed for the throw.
          const follow = 1 - Math.exp(-22 * dt);
          const stepX = (grip.x - body.x) * follow;
          const stepY = (grip.y - body.y) * follow;
          const speed = Math.max(dt, 0.004);
          body.vx = body.vx * 0.6 + (stepX / speed) * 0.4;
          body.vy = body.vy * 0.6 + (stepY / speed) * 0.4;
          body.x += stepX;
          body.y += stepY;
          seat.style.transform = `translate(${body.x.toFixed(2)}px, ${body.y.toFixed(2)}px)`;
          return;
        }
        if (held === id || clashing) {
          // Glides to a stop where it is.
          const brake = Math.exp(-9 * dt);
          body.vx *= brake;
          body.vy *= brake;
        } else {
          const r = seat.offsetWidth / 2;
          const talks =
            current.lines[id] ??
            next.lines[id] ??
            (current.clash ? undefined : at(s - 1).lines[id]);
          const reach = width / 2 - r - 2;
          const wave = Math.sin(t * (0.55 + i * 0.09) + i * 2.1);
          const middle =
            talks === undefined
              ? width / 2 + wave * reach
              : current.sides[id] === 'left'
                ? r + 38 + wave * 34
                : width - r - 38 + wave * 34;
          const goalX = middle - r - seat.offsetLeft;
          const goalY = Math.sin(t * (0.9 + i * 0.13) + i * 1.7) * 5;
          const pull = 2.6;
          body.vx += (pull * (goalX - body.x) - 2.9 * body.vx) * dt;
          body.vy += (pull * (goalY - body.y) - 2.9 * body.vy) * dt;
        }
        // Make way for the one being dragged.
        const mover = grip?.moved ? seats.current[grip.id] : null;
        if (grip && mover) {
          const other = bodies.current[grip.id];
          const dx = seat.offsetLeft + body.x - (mover.offsetLeft + other.x);
          const dy = seat.offsetTop + body.y - (mover.offsetTop + other.y);
          const gap = Math.hypot(dx, dy) || 1;
          const near = seat.offsetWidth * 1.35;
          if (gap < near) {
            const push = (near - gap) * 40 * dt;
            body.vx += (dx / gap) * push;
            body.vy += (dy / gap) * push;
          }
        }
        body.x += body.vx * dt;
        body.y += body.vy * dt;
        // Soft walls, which only a throw or a push ever reaches.
        const minX = -seat.offsetLeft;
        const maxX = width - seat.offsetWidth - seat.offsetLeft;
        const minY = -seat.offsetTop;
        const maxY = node.clientHeight - seat.offsetHeight - seat.offsetTop;
        if (body.x < minX || body.x > maxX) body.vx *= -0.45;
        if (body.y < minY || body.y > maxY) body.vy *= -0.45;
        body.x = clamp(body.x, minX, maxX);
        body.y = clamp(body.y, minY, maxY);
        seat.style.transform = `translate(${body.x.toFixed(2)}px, ${body.y.toFixed(2)}px)`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  // The clash: both step back, charge to the point between them, hit, and
  // bounce back to where they floated.
  useEffect(() => {
    if (!running || !beat.clash) return;
    const [a, b] = (Object.keys(beat.lines) as Agent[]).map((id) => {
      const disc = discs.current[id];
      const seat = seats.current[id];
      if (!disc || !seat) return null;
      const r = seat.offsetWidth / 2;
      const { x, y } = bodies.current[id];
      return {
        disc,
        r,
        x: seat.offsetLeft + r + x,
        y: seat.offsetTop + r + y,
      };
    });
    if (!a || !b) return;
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };

    const moves = [a, b].map((one) => {
      const dx = mid.x - one.x;
      const dy = mid.y - one.y;
      const length = Math.hypot(dx, dy) || 1;
      const turn = Math.sign(dx) * 14;
      // `along` is a distance on the line toward the other one.
      const pose = (along: number, deg: number) =>
        `translate(${(dx / length) * along}px, ${(dy / length) * along}px) rotate(${deg}deg)`;
      return one.disc.animate(
        [
          { transform: pose(0, 0), easing: 'ease-out' },
          { transform: pose(-8, -turn), offset: 0.2, easing: 'ease-in' },
          {
            transform: pose(length - one.r, turn),
            offset: IMPACT,
            easing: 'ease-out',
          },
          { transform: pose(-5, -turn), offset: 0.68, easing: 'ease-in-out' },
          { transform: pose(0, 0) },
        ],
        CLASH_MS,
      );
    });

    const burst = spark.current;
    if (burst) {
      burst.style.left = `${mid.x}px`;
      burst.style.top = `${mid.y}px`;
      moves.push(
        burst.animate(
          [
            { opacity: 0, scale: 0.6 },
            { opacity: 1, scale: 1, offset: 0.25 },
            { opacity: 0, scale: 1.45 },
          ],
          {
            duration: 700,
            delay: CLASH_MS * IMPACT - 90,
            easing: 'ease-out',
          },
        ),
      );
    }
    return () => moves.forEach((animation) => animation.cancel());
  }, [running, beat]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (!(event.target as Element).closest?.('[data-seat], [role=dialog]'))
        spent.current = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      clearTimeout(countdown.current);
    };
  }, []);

  const stopCountdown = () => {
    clearTimeout(countdown.current);
    countdown.current = 0;
  };

  const chat = (id: Agent) => {
    stopCountdown();
    spent.current = true;
    setPicked(null);
    openCommandBar({ agent: id });
  };

  // Started by the mouse moving, not by it being over the agent: an agent that
  // drifts or scrolls under a still pointer must not open anything.
  const startCountdown = (id: Agent, event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse' || event.buttons) return;
    if (countdown.current || spent.current) return;
    countdown.current = window.setTimeout(() => chat(id), REST_MS);
  };

  // Touch has no pointer leaving: a tap anywhere else lets the chat go on.
  useEffect(() => {
    if (!picked) return;
    const away = (event: PointerEvent) => {
      if (!(event.target as Element).closest('[data-seat]')) setPicked(null);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [picked]);

  /** Slides the card sideways so it stays inside the stage, then opens it. */
  const pick = (id: Agent) => {
    const seat = seats.current[id];
    const card = seat?.querySelector<HTMLElement>('[data-card]');
    const width = stage.current?.clientWidth ?? 0;
    if (seat && card) {
      const x = seat.offsetLeft + seat.offsetWidth / 2 + bodies.current[id].x;
      const half = card.offsetWidth / 2;
      const shift = clamp(x, half, width - half) - x;
      card.style.setProperty('--shift', `${shift}px`);
    }
    setPicked(id);
  };

  const grab = (id: Agent, event: React.PointerEvent<HTMLButtonElement>) => {
    const box = stage.current;
    stopCountdown();
    dragged.current = false;
    opens.current = event.pointerType === 'mouse' || picked === id;
    if (!running || !box || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    // The page is zoomed, so screen pixels are not layout pixels.
    const scale = box.getBoundingClientRect().width / box.offsetWidth || 1;
    const { x, y } = bodies.current[id];
    drag.current = {
      id,
      fromX: event.clientX / scale - x,
      fromY: event.clientY / scale - y,
      x,
      y,
      scale,
      moved: false,
    };
    pick(id);
  };

  const move = (id: Agent, event: React.PointerEvent<HTMLButtonElement>) => {
    const grip = drag.current;
    const box = stage.current;
    const seat = seats.current[id];
    if (!grip || grip.id !== id || !box || !seat) return;
    const x = event.clientX / grip.scale - grip.fromX;
    const y = event.clientY / grip.scale - grip.fromY;
    // A few pixels of slack, so a tap with a shaky finger stays a tap.
    if (!grip.moved && Math.hypot(x - grip.x, y - grip.y) < 5) return;
    if (!grip.moved) {
      grip.moved = true;
      dragged.current = true;
      setDragging(true);
    }
    grip.x = clamp(
      x,
      -seat.offsetLeft,
      box.clientWidth - seat.offsetWidth - seat.offsetLeft,
    );
    grip.y = clamp(
      y,
      -seat.offsetTop,
      box.clientHeight - seat.offsetHeight - seat.offsetTop,
    );
  };

  const drop = (id: Agent) => {
    const grip = drag.current;
    drag.current = null;
    if (!grip?.moved) return;
    spent.current = true;
    const body = bodies.current[id];
    body.vx = clamp(body.vx, -700, 700);
    body.vy = clamp(body.vy, -700, 700);
    setDragging(false);
    setPicked(null);
  };

  return (
    <div
      ref={stage}
      className={cn(
        'relative h-[9.5rem] w-full max-w-[20.5rem] select-none',
        className,
      )}
    >
      {order.map((id) => {
        const agent = { ...agents[id], ...parts[id] };
        const isPicked = picked === id;
        const lit = isPicked || (!picked && beat.lines[id] !== undefined);

        return (
          <div
            key={id}
            data-seat=""
            ref={(node) => {
              seats.current[id] = node;
            }}
            className={cn('absolute size-11', agent.home, isPicked && 'z-10')}
          >
            <button
              type="button"
              aria-label={`${agent.name}. ${agent.does}. Start a chat.`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && pick(id)}
              onPointerLeave={(e) => {
                stopCountdown();
                if (e.pointerType === 'mouse' && !drag.current) setPicked(null);
              }}
              onPointerDown={(e) => grab(id, e)}
              onPointerMove={(e) => {
                startCountdown(id, e);
                move(id, e);
              }}
              onPointerUp={() => drop(id)}
              onPointerCancel={() => drop(id)}
              onFocus={() => pick(id)}
              onBlur={() => setPicked(null)}
              onClick={(e) => {
                if (dragged.current) return;
                // A key press reports no pointer, and always opens.
                if (e.detail !== 0 && !opens.current) return pick(id);
                if (e.detail !== 0) e.currentTarget.blur();
                chat(id);
              }}
              className="relative block size-full cursor-grab touch-none rounded-full active:cursor-grabbing"
            >
              <span
                ref={(node) => {
                  discs.current[id] = node;
                }}
                className="block size-full"
              >
                <span
                  className={cn(
                    'bg-background relative flex size-full items-center justify-center rounded-full border transition-[color,border-color,scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    isPicked
                      ? cn(agent.tint, 'border-border scale-110')
                      : // Their own colours on light, grey on dark until picked.
                        cn(
                          agent.tint,
                          lit
                            ? 'border-foreground/40 dark:text-foreground'
                            : 'border-border dark:text-muted-foreground',
                        ),
                  )}
                >
                  {/* The ring that draws itself around a picked agent, and
                      one ripple that leaves it. */}
                  <svg
                    viewBox="0 0 44 44"
                    fill="none"
                    aria-hidden="true"
                    className="absolute -inset-px -rotate-90"
                  >
                    <circle
                      cx="22"
                      cy="22"
                      r="21.25"
                      pathLength="1"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeDasharray="1 1"
                      className={cn(
                        'transition-[stroke-dashoffset,opacity] ease-[cubic-bezier(0.45,0,0.55,1)]',
                        isPicked
                          ? 'opacity-100 duration-[1000ms] [stroke-dashoffset:0]'
                          : 'opacity-0 duration-500 [stroke-dashoffset:1]',
                      )}
                    />
                  </svg>
                  {isPicked ? (
                    <span
                      aria-hidden="true"
                      className="agent-ripple absolute inset-0 rounded-full border border-current"
                    />
                  ) : null}
                  <AgentMark
                    agent={id}
                    className={cn(
                      'size-5',
                      agent.move,
                      isPicked && agent.moved,
                    )}
                  />
                </span>
              </span>
            </button>

            <span aria-hidden="true" className="pointer-events-none">
              {script.map((entry, i) => {
                const text = entry.lines[id];
                if (!text) return null;
                // A clash and a quiet beat clear the older lines, and after a
                // clash the two answer only once they have hit.
                const on =
                  !picked &&
                  (entry === beat ||
                    (entry === before && !beat.clash && !isQuiet(beat)));
                // The bubble opens toward the middle of the stage.
                const fromLeft = entry.sides[id] === 'left';
                return (
                  <span
                    key={i}
                    className={cn(
                      'absolute inset-y-0 flex items-center',
                      fromLeft ? 'left-[3.5rem]' : 'right-[3.5rem]',
                    )}
                  >
                    <span
                      className={cn(
                        bubble,
                        'py-1.5',
                        fromLeft
                          ? 'origin-left rounded-bl-sm'
                          : 'origin-right rounded-br-sm',
                        on
                          ? cn(shown, entry !== beat && 'opacity-45')
                          : cn(
                              hidden,
                              fromLeft ? '-translate-x-6' : 'translate-x-6',
                            ),
                        on &&
                          entry === beat &&
                          beat.clash &&
                          running &&
                          'delay-[1150ms]',
                      )}
                    >
                      {text === INVITE ? (
                        <>
                          <span className="[@media(hover:none)]:hidden">
                            {INVITE}
                          </span>
                          <span className="hidden [@media(hover:none)]:inline">
                            Tap us to chat.
                          </span>
                        </>
                      ) : (
                        text
                      )}
                    </span>
                  </span>
                );
              })}
              <span
                data-card=""
                className={cn(
                  'absolute left-1/2 z-10 [transform:translateX(calc(-50%_+_var(--shift,0px)))]',
                  agent.card,
                )}
              >
                <span
                  className={cn(
                    bubble,
                    'block [transform-origin:calc(50%_-_var(--shift,0px))_var(--from)] py-2',
                    id === 'deepseek' ? '[--from:100%]' : '[--from:0%]',
                    isPicked && !dragging
                      ? 'translate-y-0 scale-100 duration-700'
                      : cn(
                          hidden,
                          id === 'deepseek'
                            ? 'translate-y-4'
                            : '-translate-y-4',
                        ),
                  )}
                >
                  <span className="flex justify-between gap-6">
                    <span className="font-medium">{agent.name}</span>
                    <span className="text-muted-foreground">
                      <span className="[@media(hover:none)]:hidden">
                        Stay to chat
                      </span>
                      <span className="hidden [@media(hover:none)]:inline">
                        Tap to chat
                      </span>
                    </span>
                  </span>
                  <span className="text-muted-foreground block">
                    {agent.does}
                  </span>
                </span>
              </span>
            </span>
          </div>
        );
      })}

      <svg
        ref={spark}
        viewBox="-30 -30 60 60"
        aria-hidden="true"
        className="text-brand pointer-events-none absolute z-20 -mt-10 -ml-10 size-20 opacity-0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        {[22, 67, 112, 157, 202, 247, 292, 337].map((deg) => (
          <path key={deg} d="M0 -19V-27" transform={`rotate(${deg})`} />
        ))}
      </svg>
    </div>
  );
}
