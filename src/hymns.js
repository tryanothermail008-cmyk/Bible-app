import catalog from "./hymn-catalog.json" with { type: "json" };
export const hymns = catalog;
export const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[’‘]/g, "'");
export function searchHymns(query, topic = "all") {
  const terms = fold(query).trim().split(/\s+/).filter(Boolean);
  return hymns.filter(
    (h) =>
      (topic === "all" || h.topic === topic) &&
      terms.every((t) =>
        fold([h.title, h.author, h.topic, h.lyrics].join(" ")).includes(t),
      ),
  );
}
export const tokens = (text) =>
  fold(text).match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) || [];
export function concordance(bible, word, book = "all") {
  const query = tokens(word);
  if (query.length !== 1)
    return { rows: [], occurrences: 0, invalid: !!word.trim() };
  const rows = [];
  let occurrences = 0;
  bible.forEach((entry, b) => {
    if (book !== "all" && b !== Number(book)) return;
    entry.chapters.forEach((chapter, c) =>
      chapter.forEach((text, v) => {
        if (!text) return;
        const count = tokens(text).filter((t) => t === query[0]).length;
        if (count) {
          rows.push({
            b,
            c,
            v,
            text,
            count,
            label: `${entry.name} ${c + 1}:${v + 1}`,
          });
          occurrences += count;
        }
      }),
    );
  });
  return { rows, occurrences, invalid: false };
}
