export const emptyHymnPreferences = () => ({
  favorites: [],
  recent: [],
  set: [],
});
export function validHymnPreferences(value) {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) =>
      ["favorites", "recent", "set"].includes(key),
    ) &&
    ["favorites", "recent", "set"].every(
      (key) =>
        Array.isArray(value[key]) &&
        value[key].length <= 500 &&
        value[key].every(
          (id) => typeof id === "string" && /^[a-z0-9-]{1,150}$/.test(id),
        ) &&
        new Set(value[key]).size === value[key].length,
    )
  );
}
export function loadHymnPreferences() {
  try {
    const value = JSON.parse(localStorage.getItem("abide-hymns"));
    return validHymnPreferences(value) ? value : emptyHymnPreferences();
  } catch {
    return emptyHymnPreferences();
  }
}
