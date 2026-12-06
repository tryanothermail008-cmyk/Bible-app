import { availableTranslationIds } from "./translations.js";
const DAY = 86400000;
export const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const dayNumber = (date) => Date.parse(`${date}T00:00:00Z`) / DAY;
export const addDays = (date, n) =>
  new Date((dayNumber(date) + n) * DAY).toISOString().slice(0, 10);
export const validDate = (d) =>
  typeof d === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  Number.isFinite(dayNumber(d)) &&
  addDays(d, 0) === d;
export const words = (text) =>
  (text.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || []).length;
export function chapters(bible, round = 1) {
  return bible.flatMap((book, b) =>
    book.chapters.map((verses, c) => ({
      id: `${round}:${b}:${c}`,
      round,
      b,
      c,
      label: `${book.name} ${c + 1}`,
      words: verses.reduce(
        (n, v) => n + words(typeof v === "string" ? v : v.text || ""),
        0,
      ),
    })),
  );
}
// Contiguous whole chapters, nearest cumulative word target. Every input occurs exactly once.
export function balance(items, count) {
  if (count <= 0) return [];
  const result = Array.from({ length: count }, () => []);
  let index = 0,
    consumed = 0;
  const total = items.reduce((n, x) => n + x.words, 0);
  for (let day = 0; day < count; day++) {
    const target = (total * (day + 1)) / count;
    while (
      index < items.length &&
      (day === count - 1 ||
        (consumed < target &&
          (result[day].length === 0 ||
            Math.abs(consumed + items[index].words - target) <=
              Math.abs(consumed - target))))
    ) {
      const item = items[index++];
      result[day].push(item);
      consumed += item.words;
    }
  }
  return result;
}
export const readingDay = (offset, mode) =>
  offset >= 0 && offset < 364 && (mode !== "six" || offset % 7 !== 6);
export function schedule(bible, mode = "daily") {
  const output = Array.from({ length: 365 }, () => []);
  for (let round = 1; round <= 2; round++) {
    const offsets = Array.from(
      { length: 182 },
      (_, i) => i + (round - 1) * 182,
    ).filter((i) => readingDay(i, mode));
    balance(chapters(bible, round), offsets.length).forEach(
      (part, i) => (output[offsets[i]] = part),
    );
  }
  return output;
}
export function remainingSchedule(bible, state, today) {
  const elapsed = Math.max(0, dayNumber(today) - dayNumber(state.start));
  const remaining = [...chapters(bible, 1), ...chapters(bible, 2)].filter(
    (c) => !state.marks[c.id],
  );
  const slots = Array.from({ length: 364 }, (_, i) => i).filter(
    (i) => i >= elapsed && readingDay(i, state.mode),
  );
  if (!slots.length)
    return { today: remaining.slice(0, 7), remaining, slots: 0, expired: true };
  const output = new Map();
  if (
    elapsed < 182 &&
    slots.some((i) => i < 182) &&
    remaining.some((c) => c.round === 1)
  ) {
    const first = slots.filter((i) => i < 182),
      second = slots.filter((i) => i >= 182);
    balance(
      remaining.filter((c) => c.round === 1),
      first.length,
    ).forEach((p, i) => output.set(first[i], p));
    balance(
      remaining.filter((c) => c.round === 2),
      second.length,
    ).forEach((p, i) => output.set(second[i], p));
  } else
    balance(remaining, slots.length).forEach((p, i) => output.set(slots[i], p));
  return {
    today: output.get(elapsed) || [],
    remaining,
    slots: slots.length,
    expired: false,
  };
}
export function quizFor(bible, items) {
  const candidates = items
    .flatMap((item) =>
      bible[item.b].chapters[item.c].map((v, i) => ({
        text: typeof v === "string" ? v : v.text,
        ref: `${item.label}:${typeof v === "string" ? i + 1 : v.number || i + 1}`,
      })),
    )
    .filter(
      (v) =>
        v.text &&
        v.text.length > 35 &&
        v.text.length < 450 &&
        /(?:\p{L}\p{M}*){4,}/u.test(v.text),
    );
  return Array.from({ length: Math.min(3, candidates.length) }, (_, i) => {
    const v = candidates[Math.floor((i * candidates.length) / 3)],
      matches = [...v.text.matchAll(/(?:\p{L}\p{M}*){4,}/gu)];
    if (!matches.length) return null;
    const word = matches[Math.floor(matches.length / 2)];
    return {
      ...v,
      answer: word[0],
      question:
        v.text.slice(0, word.index) +
        "____" +
        v.text.slice(word.index + word[0].length),
    };
  }).filter(Boolean);
}
export function calendarFile(state, time) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
    throw Error("Choose a valid reminder time.");
  const start = state.start.replaceAll("-", ""),
    clock = time.replace(":", "") + "00";
  const weekdays = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const rest =
    weekdays[new Date(`${addDays(state.start, 6)}T00:00:00Z`).getUTCDay()];
  const rule =
    state.mode === "six"
      ? `FREQ=WEEKLY;BYDAY=${weekdays.filter((d) => d !== rest).join(",")};COUNT=312`
      : "FREQ=DAILY;COUNT=364";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Abide//Bible Journey//EN",
    "BEGIN:VEVENT",
    `UID:abide-journey-${start}-${state.mode}@local`,
    `DTSTAMP:${new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "")}`,
    `DTSTART:${start}T${clock}`,
    `RRULE:${rule}`,
    "DURATION:PT30M",
    "SUMMARY:Abide - one small Bible portion",
    "DESCRIPTION:Good to see you. Continue where you stopped. Open Abide for your portions.",
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Time for one small Bible portion",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
export function validJourney(s, bible) {
  if (
    !s ||
    s.version !== 1 ||
    !validDate(s.start) ||
    !["daily", "six"].includes(s.mode) ||
    !availableTranslationIds.includes(s.translation) ||
    !s.marks ||
    Array.isArray(s.marks) ||
    typeof s.marks !== "object"
  )
    return false;
  const ids = new Set(
    [...chapters(bible, 1), ...chapters(bible, 2)].map((c) => c.id),
  );
  if (
    Object.entries(s.marks).some(
      ([id, date]) => !ids.has(id) || !validDate(date) || date < s.start,
    )
  )
    return false;
  const first = chapters(bible, 1);
  if (
    Object.keys(s.marks).some((id) => id.startsWith("2:")) &&
    first.some((c) => !s.marks[c.id])
  )
    return false;
  const lastFirst = first.reduce(
    (d, c) => (s.marks[c.id] > d ? s.marks[c.id] : d),
    s.start,
  );
  if (
    Object.entries(s.marks).some(
      ([id, date]) => id.startsWith("2:") && date < lastFirst,
    )
  )
    return false;
  if (
    !s.journal ||
    typeof s.journal !== "object" ||
    Array.isArray(s.journal) ||
    Object.keys(s.journal).length > 3660
  )
    return false;
  if (
    Object.entries(s.journal).some(
      ([date, j]) =>
        !validDate(date) ||
        !j ||
        typeof j.learn !== "string" ||
        typeof j.act !== "string" ||
        j.learn.length > 5000 ||
        j.act.length > 5000,
    )
  )
    return false;
  if (
    s.assignment &&
    (!validDate(s.assignment.date) ||
      !Array.isArray(s.assignment.ids) ||
      s.assignment.ids.length > 2378 ||
      new Set(s.assignment.ids).size !== s.assignment.ids.length ||
      s.assignment.ids.some((id) => !ids.has(id)))
  )
    return false;
  return true;
}
