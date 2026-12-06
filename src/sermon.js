export const studyFields = ["summary", "scriptures", "takeaways", "actions"];
export function validStudy(value, duration) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  if (
    studyFields.some(
      (k) => typeof value[k] !== "string" || value[k].length > 30000,
    )
  )
    return false;
  if (!Array.isArray(value.bookmarks) || value.bookmarks.length > 500)
    return false;
  const ids = new Set();
  return value.bookmarks.every((b) => {
    if (
      !b ||
      typeof b.id !== "string" ||
      !/^[\w-]{1,100}$/.test(b.id) ||
      ids.has(b.id) ||
      typeof b.label !== "string" ||
      b.label.length > 200 ||
      !Number.isFinite(b.at) ||
      b.at < 0 ||
      b.at > duration
    )
      return false;
    ids.add(b.id);
    return true;
  });
}
export function emptyStudy() {
  return {
    summary: "",
    scriptures: "",
    takeaways: "",
    actions: "",
    bookmarks: [],
  };
}
export function studyMarkdown(message, study, clock) {
  return (
    `# ${message.title} — study notes\n\nPersonal notes, not a verbatim transcript or generated summary.\n\n` +
    studyFields
      .map(
        (k) =>
          `## ${k[0].toUpperCase() + k.slice(1)}\n\n${study[k] || "(Not added)"}`,
      )
      .join("\n\n") +
    "\n\n## Bookmarks\n\n" +
    study.bookmarks.map((b) => `- [${clock(b.at)}] ${b.label}`).join("\n") +
    "\n"
  );
}
