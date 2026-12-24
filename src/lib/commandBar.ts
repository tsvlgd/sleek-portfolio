import type { Agent } from '@/config/Agents';

const EVENT = 'command-bar:open';

export type CommandBarRequest = {
  agent?: Agent;
  /** Open on the list of agents instead of the list of places. */
  pickAgent?: boolean;
};

/** Opens the command bar from anywhere; the header owns it and listens. */
export function openCommandBar(request: CommandBarRequest = {}) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: request }));
}

export function onCommandBar(open: (request: CommandBarRequest) => void) {
  const listener = (event: Event) =>
    open((event as CustomEvent<CommandBarRequest>).detail ?? {});
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
