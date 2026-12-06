// Search only device-local text. Accent folding supports Yoruba keyboard input.
export const fold = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
export function findMessages(
  messages,
  query = "",
  filter = "all",
  order = "newest",
) {
  const terms = fold(query).trim().split(/\s+/).filter(Boolean);
  return messages
    .filter((m) => {
      if (filter === "audio" && !m.chunks) return false;
      if (filter === "interrupted" && m.status === "saved") return false;
      if (
        filter === "study" &&
        ![
          m.study?.summary,
          m.study?.scriptures,
          m.study?.takeaways,
          m.study?.actions,
          ...(m.study?.bookmarks || []).map((b) => b.label),
        ].some((s) => s?.trim())
      )
        return false;
      const haystack = fold(
        [
          m.title,
          m.speaker,
          m.document,
          ...(m.segments || []).map((s) => s.text),
          m.study?.summary,
          m.study?.scriptures,
          m.study?.takeaways,
          m.study?.actions,
          ...(m.study?.bookmarks || []).map((b) => b.label),
        ]
          .filter(Boolean)
          .join(" "),
      );
      return terms.every((term) => haystack.includes(term));
    })
    .sort((a, b) =>
      order === "oldest"
        ? a.created - b.created
        : order === "title"
          ? a.title.localeCompare(b.title)
          : order === "longest"
            ? b.duration - a.duration
            : b.created - a.created,
    );
}
