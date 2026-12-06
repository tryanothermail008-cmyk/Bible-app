import { availableTranslationIds } from "./translations.js";
import { parseReference } from "./references.js";
export function composeDevotional(
  { title, reference, edition, reflection, prayer, hymn },
  library,
) {
  if (!title.trim() || title.length > 200)
    throw Error("Enter a title of up to 200 characters.");
  if (!availableTranslationIds.includes(edition))
    throw Error("Choose a bundled Bible edition.");
  if (reflection.length > 8000 || prayer.length > 8000)
    throw Error("Reflection and prayer must each be under 8,000 characters.");
  const bible = library[edition],
    range = parseReference(reference, bible),
    verses = [];
  for (let c = range.c; c <= range.endC; c++)
    for (
      let v = c === range.c ? range.v : 0;
      v <=
      (c === range.endC ? range.endV : bible[range.b].chapters[c].length - 1);
      v++
    ) {
      if (verses.length >= 100)
        throw Error("Choose a shorter passage (up to 100 verses).");
      verses.push(
        `${c + 1}:${v + 1} ${bible[range.b].chapters[c][v] || "[Verse not present in this edition]"}`,
      );
    }
  const label = `${bible[range.b].name} ${range.c + 1}:${range.v + 1}–${range.endC + 1}:${range.endV + 1}`;
  const body = [
    `# ${title.trim()}`,
    `## Scripture — ${label} (${edition.toUpperCase()})`,
    verses.join("\n"),
    hymn
      ? `## Hymn — ${hymn.title}\n${hymn.author}\n\n${hymn.lyrics}\n\nText source: ${hymn.source}`
      : "",
    `## My reflection\n\n${reflection.trim() || "(Add your reflection)"}`,
    `## My prayer\n\n${prayer.trim() || "(Add your prayer)"}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  if (body.length > 30000)
    throw Error(
      "Session is too long for a notebook. Shorten the passage or personal writing.",
    );
  return {
    title: title.trim(),
    body,
    folder: "Devotional sessions",
    tags: ["devotional"],
    link: { b: range.b, c: range.c, v: range.v, translation: edition, label },
    updatedAt: Date.now(),
  };
}
