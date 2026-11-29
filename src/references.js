import { normalizeSearch } from "./translations.js";
const aliases = [
  "gen ge gn",
  "exo ex exod",
  "lev le lv",
  "num nu nm",
  "deut de dt",
  "josh jos",
  "judg jdg jdgs",
  "ruth ru",
  "1sam 1sa 1sm",
  "2sam 2sa 2sm",
  "1kings 1ki 1kgs",
  "2kings 2ki 2kgs",
  "1chron 1ch 1chr",
  "2chron 2ch 2chr",
  "ezra ezr",
  "neh ne",
  "est esth",
  "job jb",
  "ps psa psalm psalms",
  "prov pro pr",
  "eccl ecc",
  "song songs sos sng songofsolomon songofsongs",
  "isa is",
  "jer je jr",
  "lam la",
  "ezek ezk eze",
  "dan da dn",
  "hos ho",
  "joel jl jol",
  "amos am",
  "obad ob",
  "jonah jon",
  "mic mi",
  "nah na",
  "hab hb",
  "zeph zep",
  "hag hg",
  "zech zec",
  "mal ml",
  "matt mt mat",
  "mark mk mr mrk",
  "luke lk luk",
  "john jn jhn",
  "acts ac act",
  "rom ro rm",
  "1cor 1co",
  "2cor 2co",
  "gal ga",
  "eph ep",
  "phil php",
  "col co",
  "1thess 1th",
  "2thess 2th",
  "1tim 1ti",
  "2tim 2ti",
  "titus tit",
  "philemon phm philem",
  "heb he",
  "james jas jm",
  "1pet 1pe 1pt",
  "2pet 2pe 2pt",
  "1john 1jn",
  "2john 2jn",
  "3john 3jn",
  "jude jud",
  "rev re revelation",
];
const key = (s) => normalizeSearch(s).replace(/[.\s]/g, "");
export function parseReference(input, bible) {
  const match = input
    .trim()
    .replace(/[–—]/g, "-")
    .match(/^(.+?)\s*(\d+)(?::(\d+)(?:-(?:(\d+):)?(\d+))?)?$/);
  if (!match)
    throw Error("Use a reference such as Jn 3:16, Psalm 23, or John 3:16-4:2.");
  const bookKey = key(match[1]);
  const matches = bible
    .map((b, i) => ({ b, i }))
    .filter(({ b, i }) =>
      [b.name, b.englishName || b.name, ...aliases[i].split(" ")].some(
        (n) => key(n) === bookKey,
      ),
    );
  if (matches.length !== 1)
    throw Error("Book name is unknown or ambiguous. Use the full book name.");
  const b = matches[0].i,
    c = +match[2] - 1,
    v = match[3] ? +match[3] - 1 : 0,
    endC = match[4] ? +match[4] - 1 : c;
  if (!bible[b].chapters[c] || !bible[b].chapters[endC])
    throw Error("That chapter does not exist in this edition.");
  const endV = match[5]
    ? +match[5] - 1
    : match[3]
      ? v
      : bible[b].chapters[c].length - 1;
  if (
    v < 0 ||
    endV < 0 ||
    v >= bible[b].chapters[c].length ||
    endV >= bible[b].chapters[endC].length ||
    endC < c ||
    (endC === c && endV < v)
  )
    throw Error("Check the verse numbers and range order.");
  if (endC - c > 9)
    throw Error("Please select no more than 10 chapters at a time.");
  return { b, c, v, endC, endV };
}
export function inPassage(range, b, c, v) {
  return (
    !!range &&
    range.b === b &&
    c >= range.c &&
    c <= range.endC &&
    (c !== range.c || v >= range.v) &&
    (c !== range.endC || v <= range.endV)
  );
}
