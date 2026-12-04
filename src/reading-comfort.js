export const readingFonts = {
  serif: 'Georgia, "Times New Roman", serif',
  sans: "Arial, Helvetica, sans-serif",
  system: "system-ui, sans-serif",
};
export function comfortSettings(settings = {}) {
  return {
    font: Object.hasOwn(readingFonts, settings.font) ? settings.font : "serif",
    spacing: [1.5, 1.85, 2.2].includes(settings.spacing)
      ? settings.spacing
      : 1.85,
    width: ["narrow", "standard", "wide"].includes(settings.width)
      ? settings.width
      : "standard",
    contrast: settings.contrast === true,
  };
}
export function validComfortSettings(settings) {
  return (
    (settings.font === undefined ||
      Object.hasOwn(readingFonts, settings.font)) &&
    (settings.spacing === undefined ||
      [1.5, 1.85, 2.2].includes(settings.spacing)) &&
    (settings.width === undefined ||
      ["narrow", "standard", "wide"].includes(settings.width)) &&
    (settings.contrast === undefined || typeof settings.contrast === "boolean")
  );
}
