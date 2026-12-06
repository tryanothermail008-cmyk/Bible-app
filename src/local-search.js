import { fold } from "./hymns.js";
export const searchCategories = [
  "Bible",
  "Hymns",
  "Commentary",
  "Saved notes",
  "Notebooks",
  "Prayers",
  "Messages",
  "Personal library",
];
export function* searchDocuments(
  {
    library = {},
    hymns = [],
    commentary = [],
    saved = {},
    notebooks = [],
    prayers = [],
    messages = [],
    personal = null,
  },
  category = "All",
  edition = "asv",
) {
  const include = (name) => category === "All" || category === name;
  if (include("Bible"))
    for (const [b, book] of (library[edition] || []).entries())
      for (const [c, chapter] of book.chapters.entries())
        for (const [v, text] of chapter.entries())
          yield {
            category: "Bible",
            title: `${book.name} ${c + 1}:${v + 1} (${edition.toUpperCase()})`,
            text,
            b,
            c,
            edition,
          };
  if (include("Hymns"))
    for (const h of hymns)
      yield {
        category: "Hymns",
        title: h.title,
        text: h.lyrics,
        metadata: `${h.author} ${h.topic}`,
      };
  if (include("Commentary"))
    for (const h of commentary)
      yield {
        category: "Commentary",
        title: `${h.title} — ${h.reference}`,
        text: `AI-assisted editorial commentary\n\n${h.text}\n\n${h.question}`,
        b: h.b,
        c: h.c,
        edition: "asv",
      };
  if (include("Saved notes"))
    for (const h of Object.values(saved))
      yield {
        category: "Saved notes",
        title: `${h.bookName || "Saved passage"} ${h.c + 1}:${h.v + 1}`,
        text: [h.text, h.note].filter(Boolean).join("\n\n"),
        b: h.b,
        c: h.c,
        edition: h.translation || "asv",
      };
  if (include("Notebooks"))
    for (const h of notebooks)
      yield {
        category: "Notebooks",
        title: h.title,
        text: h.body,
        metadata: [h.folder, ...(h.tags || [])].join(" "),
      };
  if (include("Prayers"))
    for (const h of prayers)
      yield {
        category: "Prayers",
        title: h.answered ? "Answered prayer" : "Prayer",
        text: h.text,
      };
  if (include("Messages"))
    for (const h of messages)
      yield {
        category: "Messages",
        title: h.title || "Untitled message",
        text: h.document || (h.segments || []).map((s) => s.text).join("\n"),
        metadata: h.speaker || "",
      };
  if (include("Personal library") && personal) {
    for (const h of personal.hymns || [])
      yield {
        category: "Personal library",
        title: `${h.title} — hymnbook page ${h.page}`,
        text: h.text,
      };
    for (const book of personal.books || [])
      for (const p of book.pages)
        yield {
          category: "Personal library",
          title: `${book.title} — PDF page ${p.page}`,
          text: p.text,
        };
  }
}
export async function runLocalSearch(
  source,
  query,
  { category = "All", edition = "asv", signal, limit = 200 } = {},
) {
  const terms = fold(query).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return { rows: [], truncated: false };
  const rows = [];
  let scanned = 0;
  for (const doc of searchDocuments(source, category, edition)) {
    if (signal?.aborted)
      throw new DOMException("Search cancelled", "AbortError");
    const value = fold(`${doc.title} ${doc.metadata || ""} ${doc.text || ""}`);
    if (terms.every((t) => value.includes(t))) {
      if (rows.length === limit) return { rows, truncated: true };
      rows.push(doc);
    }
    if (++scanned % 250 === 0)
      await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return { rows, truncated: false };
}
