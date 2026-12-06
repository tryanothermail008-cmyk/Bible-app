import { validCalendar } from "./calendar.js";
import { availableTranslationIds } from "./translations.js";
import { validReadingPositions } from "./reading-positions.js";
import { validComfortSettings } from "./reading-comfort.js";
import { validHymnPreferences } from "./hymn-preferences.js";
import { validJourney } from "./journey.js";
import { validStudy } from "./sermon.js";
import {
  listMessages,
  readChunk,
  restoreMessageRecords,
} from "./message-store.js";
export const AUDIO_LIMIT = 20 * 1024 * 1024,
  FILE_LIMIT = 40 * 1024 * 1024;
const keys = [
  "calendar",
  "readingPositions",
  "hymns",
  "saved",
  "prayers",
  "plans",
  "notebooks",
  "settings",
  "translation",
  "position",
  "journey",
];
function fail() {
  throw Error(
    "This file is not a valid supported Abide backup. Nothing was restored.",
  );
}
const object = (v) => v && typeof v === "object" && !Array.isArray(v);
const text = (v, max) => typeof v === "string" && v.length <= max;
const integer = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
function safeTree(value, depth = 0) {
  if (depth > 15) fail();
  if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) {
      if (["__proto__", "constructor", "prototype"].includes(k)) fail();
      safeTree(v, depth + 1);
    }
}
function reference(v, library) {
  return (
    object(v) &&
    availableTranslationIds.includes(v.translation || "asv") &&
    integer(v.b, 0, 65) &&
    integer(v.c, 0, library[v.translation || "asv"][v.b].chapters.length - 1) &&
    integer(
      v.v,
      0,
      library[v.translation || "asv"][v.b].chapters[v.c].length - 1,
    )
  );
}
const blob64 = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result.split(",")[1]);
    r.onerror = () => reject(Error("Audio could not be read for backup."));
    r.readAsDataURL(blob);
  });
export async function makeBackup(includeAudio) {
  const data = {};
  for (const key of keys) {
    const value = localStorage.getItem("abide-" + key);
    if (value !== null) data[key] = JSON.parse(value);
  }
  const messages = await listMessages();
  if (includeAudio && messages.reduce((n, m) => n + m.bytes, 0) > AUDIO_LIMIT)
    throw Error(
      "Audio exceeds the 20 MB portable-backup limit. Export audio separately from Messages, or make a transcript-only backup.",
    );
  const records = [];
  for (const m of messages) {
    const audio = [];
    if (includeAudio)
      for (let i = 0; i < m.chunks; i++) {
        const blob = await readChunk(m.id, i);
        if (!blob)
          throw Error(
            "A recording chunk is missing. Export other data without audio and inspect that message.",
          );
        audio.push(await blob64(blob));
      }
    records.push({ metadata: m, audio, includesAudio: includeAudio });
  }
  return {
    app: "abide",
    schema: 1,
    createdAt: new Date().toISOString(),
    data,
    messages: records,
  };
}
export function validateBackup(input, library) {
  safeTree(input);
  if (
    !object(input) ||
    input.app !== "abide" ||
    input.schema !== 1 ||
    !object(input.data) ||
    !Array.isArray(input.messages) ||
    input.messages.length > 1000
  )
    fail();
  const d = input.data;
  if(d.calendar !== undefined && !validCalendar(d.calendar)) fail();
  if (
    d.readingPositions !== undefined &&
    !validReadingPositions(d.readingPositions)
  )
    fail();
  if (d.hymns !== undefined && !validHymnPreferences(d.hymns)) fail();
  if (
    d.journey !== undefined &&
    d.journey !== null &&
    !validJourney(d.journey, library.asv)
  )
    fail();
  if (Object.keys(d).some((k) => !keys.includes(k))) fail();
  if (d.saved !== undefined) {
    if (!object(d.saved) || Object.keys(d.saved).length > 10000) fail();
    for (const [k, s] of Object.entries(d.saved)) {
      if (
        !reference(s, library) ||
        !text(s.note, 30000) ||
        typeof s.highlight !== "boolean" ||
        (s.text !== undefined && !text(s.text, 30000)) ||
        (s.bookName !== undefined && !text(s.bookName, 200))
      )
        fail();
      const id = s.translation || "asv";
      if (k !== (id === "asv" ? "" : id + ":") + `${s.b}:${s.c}:${s.v}`) fail();
    }
  }
  if (d.prayers !== undefined) {
    if (!Array.isArray(d.prayers) || d.prayers.length > 10000) fail();
    for (const p of d.prayers)
      if (
        !object(p) ||
        !integer(p.id, 0, Number.MAX_SAFE_INTEGER) ||
        !text(p.text, 5000) ||
        typeof p.answered !== "boolean"
      )
        fail();
  }
  if (
    d.prayers &&
    new Set(d.prayers.map((p) => p.id)).size !== d.prayers.length
  )
    fail();
  if (d.plans !== undefined) {
    if (!object(d.plans)) fail();
    for (const [id, n] of Object.entries(d.plans))
      if (
        !["peace", "john", "wisdom"].includes(id) ||
        !integer(n, 0, { peace: 7, john: 21, wisdom: 31 }[id])
      )
        fail();
  }
  if (d.notebooks !== undefined) {
    if (!Array.isArray(d.notebooks) || d.notebooks.length > 10000) fail();
    for (const n of d.notebooks)
      if (
        !object(n) ||
        !text(n.id, 100) ||
        !n.id ||
        !text(n.title, 200) ||
        !text(n.body, 30000) ||
        !text(n.folder, 100) ||
        !Array.isArray(n.tags) ||
        n.tags.length > 20 ||
        n.tags.some((t) => !text(t, 300)) ||
        !integer(n.updatedAt, 0, Number.MAX_SAFE_INTEGER) ||
        (n.link && (!reference(n.link, library) || !text(n.link.label, 300)))
      )
        fail();
  }
  if (
    d.notebooks &&
    new Set(d.notebooks.map((n) => n.id)).size !== d.notebooks.length
  )
    fail();
  if (
    d.translation !== undefined &&
    !availableTranslationIds.includes(d.translation)
  )
    fail();
  if (
    d.position !== undefined &&
    (!Array.isArray(d.position) ||
      d.position.length !== 2 ||
      !integer(d.position[0], 0, 65) ||
      !integer(
        d.position[1],
        0,
        library.asv[d.position[0]].chapters.length - 1,
      ))
  )
    fail();
  if (
    d.settings !== undefined &&
    (!object(d.settings) ||
      !integer(d.settings.size, 16, 32) ||
      typeof d.settings.dark !== "boolean" ||
      !validComfortSettings(d.settings))
  )
    fail();
  let bytes = 0;
  const ids = new Set();
  const messages = input.messages.map((r) => {
    const m = r?.metadata;
    if (
      !object(m) ||
      !text(m.id, 100) ||
      !/^[\w-]+$/.test(m.id) ||
      ids.has(m.id) ||
      !text(m.title, 200) ||
      !text(m.speaker, 150) ||
      !text(m.language, 30) ||
      !text(m.mime, 100) ||
      !/^audio\/(webm|mp4|ogg)/.test(m.mime) ||
      !integer(m.created, 0, Number.MAX_SAFE_INTEGER) ||
      !Number.isFinite(m.duration) ||
      m.duration < 0 ||
      !Array.isArray(m.segments) ||
      m.segments.length > 100000 ||
      !Array.isArray(r.audio) ||
      r.audio.length > 100000 ||
      typeof r.includesAudio !== "boolean" ||
      (m.document !== undefined && !text(m.document, 2000000))
    )
      fail();
    if (m.study !== undefined && !validStudy(m.study, m.duration)) fail();
    ids.add(m.id);
    for (const s of m.segments)
      if (
        !object(s) ||
        !Number.isFinite(s.at) ||
        s.at < 0 ||
        !text(s.text, 30000)
      )
        fail();
    if (r.includesAudio && r.audio.length !== m.chunks) fail();
    if (!r.includesAudio && r.audio.length) fail();
    const chunks = r.audio.map((base64) => {
      if (!text(base64, FILE_LIMIT) || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64))
        fail();
      let raw;
      try {
        raw = atob(base64);
      } catch {
        fail();
      }
      bytes += raw.length;
      if (bytes > AUDIO_LIMIT) fail();
      return new Blob([Uint8Array.from(raw, (c) => c.charCodeAt(0))], {
        type: m.mime,
      });
    });
    const actual = chunks.reduce((n, b) => n + b.size, 0);
    if (r.includesAudio && actual !== m.bytes) fail();
    return {
      metadata: {
        id: m.id,
        title: m.title,
        speaker: m.speaker,
        language: m.language,
        mime: m.mime,
        created: m.created,
        duration: m.duration,
        segments: m.segments,
        document: m.document,
        ...(m.study !== undefined ? { study: m.study } : {}),
        chunks: chunks.length,
        bytes: actual,
        status: m.status === "saved" ? "saved" : "interrupted",
      },
      chunks,
    };
  });
  return { data: d, messages, bytes };
}
export async function restoreBackup(validated, preferences) {
  const currentMessages = await listMessages();
  const existing = new Set(currentMessages.map((m) => m.id));
  const incoming = validated.messages.filter(
    (r) => !existing.has(r.metadata.id),
  );
  const data = validated.data,
    writes = {};
  const current = (key) =>
    JSON.parse(localStorage.getItem("abide-" + key) || "null");
  if (data.hymns) {
    const old = current("hymns");
    writes.hymns = Object.fromEntries(
      ["favorites", "recent", "set"].map((key) => [
        key,
        [
          ...new Set([
            ...(validHymnPreferences(old) ? old[key] : []),
            ...data.hymns[key],
          ]),
        ].slice(0, key === "recent" ? 30 : 500),
      ]),
    );
  }
  if (data.journey && !current("journey")) writes.journey = data.journey;
  if (data.saved) writes.saved = { ...data.saved, ...(current("saved") || {}) };
  if (data.plans) {
    writes.plans = { ...(current("plans") || {}) };
    for (const [k, v] of Object.entries(data.plans))
      writes.plans[k] = Math.max(writes.plans[k] || 0, v);
  }
  for (const key of ["prayers", "notebooks"])
    if (data[key]) {
      const old = current(key) || [];
      const ids = new Set(old.map((x) => x.id));
      writes[key] = [...old, ...data[key].filter((x) => !ids.has(x.id))];
    }
  if (preferences)
    for (const key of [
      "settings",
      "translation",
      "position",
      "readingPositions",
    ])
      if (data[key] !== undefined) writes[key] = data[key];
  const before = {};
  try {
    for (const [k, v] of Object.entries(writes)) {
      before[k] = localStorage.getItem("abide-" + k);
      localStorage.setItem("abide-" + k, JSON.stringify(v));
    }
    await restoreMessageRecords(incoming);
  } catch (e) {
    for (const [k, v] of Object.entries(before)) {
      if (v === null) localStorage.removeItem("abide-" + k);
      else localStorage.setItem("abide-" + k, v);
    }
    throw Error(
      "Restore failed (possibly storage quota). Existing data was retained; no messages were overwritten.",
    );
  }
  return incoming.length;
}
