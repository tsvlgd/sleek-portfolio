/**
 * Works out where a sentence wants to go: "take me back home", "can I see your
 * cv?", "get me to the projcts". Plain rules, no model: a word that asks for
 * movement, then every word that is left must name one place. A sentence with
 * words left over is a question, and goes to the agent instead.
 */
export type Place = {
  label: string;
  /** Other names for it, separated by spaces. */
  also?: string;
  /** "page" or "section" breaks a tie when the visitor says so. */
  hint?: string;
};

const moves =
  /\b((take|bring|get|send|lead|show|give|let) (me|us)|go|goto|back|return|open(?! to\b)|show|see(?! you\b)|view|read|visit|jump|navigate|scroll|head|move|get (to|in)|find|check out|where(['’]?s| is| are| can| do i)|(want|like|need) to|look at|download)\b/;

/** Words that carry no place. Kept out of the match, not out of the answer. */
const filler = new Set(
  `a an and the this that my your his her their our me us i you we he she they to of on in at for from
  with about please pls plz can could would will should do does is are be it there here now just again
  want like need love let lets take bring get send lead show give go goto going return open see view
  read visit jump navigate scroll head move over find check out where wheres look website site
  portfolio page pages section part tab screen link case study info information some all one mehfooj
  mehfoojs alam s d ll ok okay hey hi claude opencode deepseek quickly straight right how what stuff
  thing things up down by`.split(/\s+/),
);

const tokens = (line: string) =>
  line
    .toLowerCase()
    .replace(/['’]s\b/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** One slip apart: a letter missing, extra, wrong, or two swapped. */
function nearly(a: string, b: string) {
  if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1)
    return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return (
    x.slice(1) === y.slice(1) ||
    x.slice(1) === y ||
    x === y.slice(1) ||
    (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
  );
}

function match(word: string, names: string[]) {
  if (names.includes(word)) return 3;
  if (word.length > 2 && names.some((name) => name.startsWith(word))) return 2;
  // "projects" for "project", "worked" for "work"
  const stem = word.replace(/(s|ed|ing)$/, '');
  if (stem.length > 2 && names.some((name) => name.startsWith(stem))) return 2;
  return names.some((name) => nearly(word, name)) ? 1 : 0;
}

/** The place this line names, best first. `sure` when it asked to be moved. */
export function goTo<T extends Place>(line: string, places: T[]) {
  const text = line.trim().toLowerCase();
  const said = tokens(text);
  let named = said.filter((word) => !filler.has(word));
  // "back home" is home; "go back" on its own is home as well.
  if (named.some((word) => word !== 'back'))
    named = named.filter((word) => word !== 'back');
  const sure = moves.test(text) || /\b(page|section)$/.test(text);

  const ranked = places
    .map((place) => {
      const label = tokens(place.label);
      const also = tokens(place.also ?? '');
      const hits = named.map((word) =>
        Math.max(match(word, label) * 1.2, match(word, also)),
      );
      const whole = label.every(
        (name) => filler.has(name) || named.some((word) => match(word, [name])),
      );
      return {
        place,
        full: hits.length > 0 && hits.every(Boolean),
        rank:
          hits.reduce((sum, hit) => sum + hit, 0) +
          (whole ? 2 : 0) +
          (place.hint && said.includes(place.hint) ? 3 : 0),
        any: hits.some((hit) => hit >= 2),
      };
    })
    .sort((a, b) => b.rank - a.rank);

  return {
    sure,
    /** Nothing named, but movement asked for: "take me there", "open it". */
    there: sure && !named.length && /\b(there|it|that|this)\b/.test(text),
    place: ranked.find(({ full }) => full)?.place,
    /** Only part of the line fits: worth asking "did you mean". */
    guess: ranked.find(({ any }) => any)?.place,
  };
}
