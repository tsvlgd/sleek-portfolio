/**
 * About copy. One line about the person, not a definition of the role and not
 * a list of technologies. The Stack section carries the tools.
 */
/** Set in ink on the home page; `rest` follows in the supporting tone. */
const lead = 'Full stack AI engineer, lately building products, not projects.';
const rest =
  'I care that they hold up in production, not just that they demo well.';

export const about = {
  name: 'Mehfooj Alam',
  lead,
  rest,
  /** Phrases set in the hero's thin italic, in white and grey (owner). */
  accents: ['products, not projects.', 'hold up in production,'],
  /** The whole line, for search results and llms.txt. */
  description: `${lead} ${rest}`,
};

/** The one line positioning used in metadata and the footer colophon. */
export const roleSummary =
  'AI Engineer. Builds AI products and the systems that keep them reliable.';
