import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  addDays,
  balance,
  calendarFile,
  chapters,
  dayNumber,
  quizFor,
  remainingSchedule,
  schedule,
  validJourney,
} from "../src/journey.js";
import { validateBackup } from "../src/backup.js";
const library = Object.fromEntries(
  ["asv", "kjv", "oycb", "bsb", "darby", "ylt"].map((id) => [
    id,
    JSON.parse(readFileSync(`public/${id}.json`)),
  ]),
);
for (const [edition, bible] of Object.entries(library)) {
  assert.equal(chapters(bible).length, 1189);
  for (const mode of ["daily", "six"]) {
    const days = schedule(bible, mode),
      flat = days.flat();
    assert.equal(flat.length, 2378);
    assert.equal(new Set(flat.map((c) => c.id)).size, 2378);
    assert.equal(days.slice(0, 182).flat().length, 1189);
    assert.equal(days.slice(182, 364).flat().length, 1189);
    assert.equal(days[364].length, 0);
    assert.equal(
      days.filter((d) => d.length).length,
      mode === "six" ? 312 : 364,
    );
    if (mode === "six")
      for (let i = 6; i < 364; i += 7) assert.deepEqual(days[i], []);
    for (const items of days.filter((d) => d.length)) {
      assert.deepEqual(
        balance(items, 3)
          .flat()
          .map((c) => c.id),
        items.map((c) => c.id),
      );
      const quiz = quizFor(bible, items);
      assert.equal(quiz.length, 3);
      for (const q of quiz) {
        assert.equal(q.question.replace("____", q.answer), q.text);
        assert.ok(q.ref.match(/\d+:\d+$/));
        assert.ok(items.some((c) => bible[c.b].chapters[c.c].includes(q.text)));
      }
    }
    const state = {
      version: 1,
      start: "2026-01-01",
      translation: edition,
      mode,
      marks: {},
      journal: {},
    };
    assert.ok(validJourney(state, bible));
    assert.equal(
      remainingSchedule(bible, state, state.start).slots,
      mode === "six" ? 312 : 364,
    );
    const late = remainingSchedule(bible, state, "2026-07-20");
    assert.equal(late.remaining.length, 2378);
    assert.ok(late.today.length > 0);
    const first = chapters(bible, 1);
    state.marks = Object.fromEntries(first.map((c) => [c.id, "2026-06-30"]));
    assert.ok(validJourney(state, bible));
    const second = remainingSchedule(bible, state, "2026-07-02");
    assert.ok(second.today.every((c) => c.round === 2));
    assert.equal(second.remaining.length, 1189);
    state.marks["2:0:0"] = "2026-06-29";
    assert.ok(!validJourney(state, bible));
    state.marks["2:0:0"] = "2026-07-02";
    assert.ok(validJourney(state, bible));
    const restored = validateBackup(
      { app: "abide", schema: 1, data: { journey: state }, messages: [] },
      library,
    );
    assert.deepEqual(restored.data.journey, state);
    delete state.marks["1:0:0"];
    assert.ok(!validJourney(state, bible));
  }
}
assert.equal(addDays("2028-02-28", 1), "2028-02-29");
assert.equal(dayNumber("2026-03-30") - dayNumber("2026-03-29"), 1);
assert.ok(!validJourney({ version: 1, start: "2026-02-30" }, library.asv));
assert.match(
  calendarFile({ start: "2026-01-01", mode: "daily" }, "07:30"),
  /DTSTART:20260101T073000/,
);
assert.match(
  calendarFile({ start: "2026-01-01", mode: "six" }, "07:30"),
  /COUNT=312/,
);
assert.doesNotMatch(
  calendarFile({ start: "2026-01-01", mode: "six" }, "07:30"),
  /BYDAY=[^;]*WE/,
);
assert.throws(() =>
  calendarFile({ start: "2026-01-01", mode: "daily" }, "25:00"),
);
assert.deepEqual(balance([], 3), [[], [], []]);
console.log(
  "PASS: 6 editions × 2 schedules, 2378 unique chapters, round deadlines, 364/312 reading days, portions, all daily quiz samples, catch-up, dates, calendar, progress validation and backup.",
);
