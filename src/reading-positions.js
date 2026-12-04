export function loadReadingPositions() {
  try {
    const value = JSON.parse(localStorage.getItem("abide-readingPositions"));
    return validReadingPositions(value) ? value : {};
  } catch {
    return {};
  }
}
export function validReadingPositions(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.entries(value).every(([key, v]) => {
    if (key === "commentary") return typeof v === "string" && v.length <= 200;
    if (key === "personal")
      return (
        v &&
        typeof v === "object" &&
        ["kind", "index", "title", "count"].every((k) => Object.hasOwn(v, k)) &&
        (v.kind === "hymns" || /^\d{1,2}$/.test(v.kind)) &&
        Number.isInteger(v.index) &&
        v.index >= 0 &&
        v.index < 10000 &&
        typeof v.title === "string" &&
        v.title.length <= 300 &&
        Number.isInteger(v.count) &&
        v.count >= 0 &&
        v.count <= 10000
      );
    return false;
  });
}
export function saveReadingPosition(key, value) {
  const next = { ...loadReadingPositions(), [key]: value };
  if (!validReadingPositions(next)) throw Error("Invalid reading position");
  localStorage.setItem("abide-readingPositions", JSON.stringify(next));
}
