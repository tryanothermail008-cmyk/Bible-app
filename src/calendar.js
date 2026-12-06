import { validDate, dayNumber, localDate } from "./journey.js";
export const emptyCalendar = { events: [], notifications: false };
export function validCalendar(value) {
  return (
    !!value &&
    typeof value.notifications === "boolean" &&
    Array.isArray(value.events) &&
    value.events.length <= 2000 &&
    new Set(value.events.map((e) => e?.id)).size === value.events.length &&
    value.events.every(
      (e) =>
        e &&
        typeof e.id === "string" &&
        /^[a-zA-Z0-9-]{1,80}$/.test(e.id) &&
        typeof e.title === "string" &&
        e.title.trim().length > 0 &&
        e.title.length <= 200 &&
        validDate(e.date) &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(e.time) &&
        ["event", "prayer", "devotional", "reading"].includes(e.kind) &&
        ["none", "daily", "weekly"].includes(e.repeat) &&
        typeof e.notes === "string" &&
        e.notes.length <= 8000 &&
        typeof e.reference === "string" &&
        e.reference.length <= 200 &&
        typeof e.remind === "boolean",
    )
  );
}
export function occurs(event, date) {
  const days = dayNumber(date) - dayNumber(event.date);
  return (
    days >= 0 &&
    (days === 0 ||
      event.repeat === "daily" ||
      (event.repeat === "weekly" && days % 7 === 0))
  );
}
export function dueEvents(events, now = new Date()) {
  const date = localDate(now);
  return events.filter(
    (e) =>
      e.remind &&
      occurs(e, date) &&
      new Date(`${date}T${e.time}`).getTime() <= now.getTime(),
  );
}
const escape = (text) =>
  text
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
// Floating local times deliberately follow the importing device's timezone.
export function exportCalendar(events) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Abide//Personal Calendar//EN",
  ];
  for (const e of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}@abide.local`,
      `DTSTAMP:${new Date()
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "")}`,
      `DTSTART:${e.date.replaceAll("-", "")}T${e.time.replace(":", "")}00`,
      "DURATION:PT30M",
      `SUMMARY:${escape(e.title)}`,
      `DESCRIPTION:${escape([e.reference, e.notes].filter(Boolean).join("\n"))}`,
    );
    if (e.repeat !== "none") lines.push(`RRULE:FREQ=${e.repeat.toUpperCase()}`);
    if (e.remind)
      lines.push(
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        "TRIGGER:PT0M",
        `DESCRIPTION:${escape(e.title)}`,
        "END:VALARM",
      );
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  // Fold on UTF-8 byte boundaries, including continuation whitespace.
  return (
    lines
      .map((line) => {
        let output = "",
          length = 0;
        for (const ch of line) {
          const size = new TextEncoder().encode(ch).length;
          if (length + size > 73) {
            output += "\r\n ";
            length = 1;
          }
          output += ch;
          length += size;
        }
        return output;
      })
      .join("\r\n") + "\r\n"
  );
}
