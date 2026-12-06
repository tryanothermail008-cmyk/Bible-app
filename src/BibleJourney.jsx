import { translations } from "./translations.js";
import React, { useEffect, useMemo, useState } from "react";
import { useSaved } from "./local-state";
import {
  addDays,
  balance,
  calendarFile,
  chapters,
  dayNumber,
  localDate,
  quizFor,
  remainingSchedule,
  schedule,
  validJourney,
} from "./journey";
import { downloadBlob } from "./message-store";

function Practice({ bible, items, edition }) {
  const questions = useMemo(() => quizFor(bible, items), [bible, items]);
  const [answers, setAnswers] = useState({}),
    [checked, setChecked] = useState(false),
    [level, setLevel] = useState(0);
  const verse = questions[0];
  return (
    <div className="journey-practice">
      <details>
        <summary>Quick quiz · 3 missing words</summary>
        <p>
          Built directly from today's assigned text ({edition.toUpperCase()}).
          Quiz results never mark chapters read.
        </p>
        {questions.map((q, i) => (
          <label key={q.ref}>
            <strong>{q.ref}</strong>
            <span>{q.question}</span>
            <input
              aria-label={`Quiz answer ${i + 1}`}
              value={answers[i] || ""}
              onChange={(e) => {
                setAnswers({ ...answers, [i]: e.target.value });
                setChecked(false);
              }}
            />
            {checked && (
              <span role="status">
                {(answers[i] || "").trim().normalize("NFC").toLowerCase() ===
                q.answer.normalize("NFC").toLowerCase()
                  ? "That matches the text."
                  : `The text says “${q.answer}”. Try again whenever you like.`}
              </span>
            )}
          </label>
        ))}
        <button className="outline" onClick={() => setChecked(true)}>
          Check answers
        </button>
      </details>
      {verse && (
        <details>
          <summary>Remember a verse · hide a little more</summary>
          <p>
            {verse.ref} · {edition.toUpperCase()}
          </p>
          <blockquote>
            {verse.text
              .split(/(\s+)/)
              .map((token, i) =>
                /\S/.test(token) &&
                (level === 3 ||
                  (level === 2 && i % 3 !== 0) ||
                  (level === 1 && i % 4 === 0))
                  ? "____"
                  : token,
              )
              .join("")}
          </blockquote>
          <button
            className="outline"
            disabled={level === 3}
            onClick={() => setLevel(level + 1)}
          >
            Hide more words
          </button>{" "}
          <button className="outline" onClick={() => setLevel(0)}>
            Reveal verse
          </button>
          <p className="small-print">
            Memory step {level} of 3. Say the verse, then reveal it to check.
          </p>
        </details>
      )}
    </div>
  );
}
export default function BibleJourney({ library, onRead }) {
  const [state, setState] = useSaved("journey", null),
    [today, setToday] = useState(localDate()),
    [start, setStart] = useState(localDate()),
    [mode, setMode] = useState("daily"),
    [edition, setEdition] = useState("asv"),
    [time, setTime] = useState("07:00"),
    [message, setMessage] = useState("");
  useEffect(() => {
    const tick = () => setToday(localDate());
    const id = setInterval(tick, 60000);
    window.addEventListener("focus", tick);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", tick);
    };
  }, []);
  const valid = !state || validJourney(state, library.asv);
  const bible = library[state?.translation] || library.asv;
  const all = useMemo(
    () => [...chapters(bible, 1), ...chapters(bible, 2)],
    [bible],
  );
  const byId = useMemo(
    () => Object.fromEntries(all.map((c) => [c.id, c])),
    [all],
  );
  const plan = useMemo(
    () => (state && valid ? remainingSchedule(bible, state, today) : null),
    [bible, state, today, valid],
  );
  useEffect(() => {
    if (
      state &&
      valid &&
      today >= state.start &&
      state.assignment?.date !== today
    ) {
      setState((s) => ({
        ...s,
        assignment: {
          date: today,
          ids: remainingSchedule(bible, s, today).today.map((c) => c.id),
        },
      }));
    }
  }, [today, state?.start, state?.assignment?.date, valid, bible]);
  if (!valid)
    return (
      <section className="bible-journey">
        <h2>Your Bible journey needs attention</h2>
        <p>
          Stored plan data could not be validated. Export a backup before making
          changes. No progress has been reset.
        </p>
      </section>
    );
  if (!state)
    return (
      <section className="bible-journey">
        <div className="eyebrow">ONE SMALL PORTION AT A TIME</div>
        <h2>The whole Bible, twice in a year</h2>
        <p>
          66 books. Two separate readings. A gentle place to begin, even if
          studying has never felt easy.
        </p>
        <p>
          Three word-balanced portions a day. Usually about 2–3 chapters each;
          long chapters can change that. Aim for round 1 by day 182 and round 2
          by day 364, with day 365 spare.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setState({
              version: 1,
              start,
              mode,
              translation: edition,
              marks: {},
              journal: {},
            });
          }}
          className="journey-setup"
        >
          <label>
            Journey start date
            <input
              type="date"
              required
              value={start}
              min="2000-01-01"
              max="2100-12-31"
              onChange={(e) => setStart(e.target.value)}
            />
          </label>
          <label>
            Reading rhythm
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="daily">
                364 reading days · about 6.5 chapters/day
              </option>
              <option value="six">
                6 days/week · 312 days · about 7.6 chapters/day
              </option>
            </select>
          </label>
          <label>
            Journey Bible edition
            <select
              value={edition}
              onChange={(e) => setEdition(e.target.value)}
            >
              {translations
                .filter((t) => t.available)
                .map((t) => (
                  <option value={t.id} key={t.id}>
                    {t.code}
                  </option>
                ))}
            </select>
          </label>
          <button className="primary" type="submit">
            Begin my twice-through journey
          </button>
        </form>
        <p className="small-print">
          Rough guide: 20–30 minutes on the daily schedule, depending on reading
          speed. Quizzes and notes take extra time. The app also estimates time
          from the actual assigned word count. Your marks are self-reported;
          there are no spiritual scores or rankings.
        </p>
      </section>
    );
  const offset = dayNumber(today) - dayNumber(state.start),
    marked = Object.keys(state.marks),
    firstDone = all
      .filter((c) => c.round === 1)
      .every((c) => state.marks[c.id]);
  const assigned = (
    state.assignment?.date === today ? state.assignment.ids : []
  )
    .map((id) => byId[id])
    .filter(Boolean);
  const portions = balance(assigned, 3),
    remaining = plan.remaining,
    baseline = schedule(bible, state.mode);
  const expected = baseline
      .slice(0, Math.max(0, Math.min(offset, 365)))
      .flat()
      .reduce((n, c) => n + c.words, 0),
    actual = all
      .filter((c) => state.marks[c.id])
      .reduce((n, c) => n + c.words, 0);
  const status =
    actual < expected
      ? "Behind the original pace"
      : actual > expected
        ? "Ahead of the original pace"
        : "On track";
  const studied = new Set([
    ...Object.values(state.marks),
    ...Object.entries(state.journal)
      .filter(([, v]) => v.learn.trim() || v.act.trim())
      .map(([date]) => date),
  ]);
  const todayWords = assigned.reduce((n, c) => n + c.words, 0),
    journal = state.journal[today] || { learn: "", act: "" };
  const allDone = marked.length === 2378,
    within =
      allDone &&
      Object.values(state.marks).every((d) => d <= addDays(state.start, 364));
  const elapsed = Math.max(1, offset + 1),
    rate = marked.length / elapsed,
    forecast = !rate
      ? null
      : remaining.length / rate > 36500
        ? "more than 100 years away at this pace"
        : addDays(today, Math.ceil(remaining.length / rate));
  function mark(items) {
    setState((s) => {
      const marks = { ...s.marks };
      for (const item of items) {
        if (item.round === 2 && all.some((c) => c.round === 1 && !marks[c.id]))
          continue;
        marks[item.id] ||= today;
      }
      return { ...s, marks };
    });
  }
  const badges = [];
  for (let r = 1; r <= 2; r++)
    bible.forEach((book, b) => {
      if (book.chapters.every((_, c) => state.marks[`${r}:${b}:${c}`]))
        badges.push(`${book.name} · round ${r}`);
    });
  return (
    <section className="bible-journey" aria-label="Twice-through Bible journey">
      <div className="eyebrow">YOUR 365-DAY BIBLE JOURNEY</div>
      <h2>Good to see you. Continue where you stopped.</h2>
      <p>
        One portion counts as showing up. Unread chapters stay here—no
        catching-up guilt.
      </p>
      <div className="journey-stats">
        <strong>Round {firstDone ? 2 : 1} of 2</strong>
        <strong>{marked.length.toLocaleString()} / 2,378 chapters</strong>
        <strong>{studied.size} days studied</strong>
        <span>{status}</span>
      </div>
      <progress
        aria-label="Twice-through chapter progress"
        max={2378}
        value={marked.length}
      />
      <p className="small-print">
        {state.translation.toUpperCase()} · Start {state.start} · Round 1 target{" "}
        {addDays(state.start, 181)} · Round 2 target {addDays(state.start, 363)}{" "}
        · Spare day {addDays(state.start, 364)}. Progress is self-reported; quiz
        scores do not count.
      </p>
      {offset < 0 ? (
        <p>
          Your journey starts on {state.start}. You can explore the Bible while
          you wait.
        </p>
      ) : allDone ? (
        <p role="status">
          {within
            ? "You marked every chapter read in two rounds within 365 days. Well done for showing up!"
            : "Both readings are complete. That is worth celebrating, even beyond the original 365-day goal."}
        </p>
      ) : (
        <>
          <p>
            {assigned.length} chapters in today's assignment ·{" "}
            {todayWords.toLocaleString()} words · about{" "}
            {Math.ceil(todayWords / 250)}–{Math.ceil(todayWords / 150)} minutes
            at 150–250 words/minute, plus quiz and notes.
          </p>
          {plan.expired ? (
            <p>
              The scheduled reading days have passed. Continue with a manageable
              seven-chapter assignment; the original deadline is not being
              silently extended.
            </p>
          ) : (
            <p>
              {remaining.length} chapters left over {plan.slots} remaining
              scheduled reading days: about{" "}
              {(remaining.length / Math.max(1, plan.slots)).toFixed(1)}{" "}
              chapters/day.{" "}
              {remaining.length / Math.max(1, plan.slots) > 10
                ? "This now needs considerably more daily time. Take a portion at a time and choose a pace you can sustain."
                : ""}
            </p>
          )}
          <p className="small-print">
            {forecast
              ? `At your recorded calendar-day pace so far, estimated finish: ${forecast}. This is an estimate, not a promise.`
              : "Mark your first reading to start a finish forecast."}
          </p>
          {!assigned.length ? (
            <p>
              Rest day or today's allocation is empty. You may return tomorrow;
              nothing unread is marked complete.
            </p>
          ) : (
            <div className="journey-portions">
              {portions.map((items, i) => (
                <article key={i}>
                  <h3>{["Morning", "Afternoon", "Evening"][i]}</h3>
                  <p className="small-print">
                    {items.reduce((n, c) => n + c.words, 0).toLocaleString()}{" "}
                    words
                  </p>
                  {!items.length && (
                    <p>No additional chapters in this portion.</p>
                  )}
                  {items.map((c) => (
                    <div className="journey-chapter" key={c.id}>
                      <button
                        className="text-button"
                        onClick={() => onRead(c.b, c.c, state.translation)}
                      >
                        {c.label} · R{c.round}
                      </button>
                      <label>
                        <input
                          type="checkbox"
                          checked={!!state.marks[c.id]}
                          disabled={
                            (!state.marks[c.id] &&
                              c.round === 2 &&
                              !firstDone) ||
                            (c.round === 1 &&
                              marked.some((id) => id.startsWith("2:")))
                          }
                          onChange={(e) => {
                            if (e.target.checked) mark([c]);
                            else
                              setState((s) => {
                                const marks = { ...s.marks };
                                delete marks[c.id];
                                return { ...s, marks };
                              });
                          }}
                        />
                        Read
                      </label>
                    </div>
                  ))}
                  <button
                    className="outline"
                    disabled={
                      !items.length ||
                      items.every((c) => state.marks[c.id]) ||
                      (items.some((c) => c.round === 2) && !firstDone)
                    }
                    onClick={() => mark(items)}
                  >
                    Mark {["morning", "afternoon", "evening"][i]} read
                  </button>
                </article>
              ))}
            </div>
          )}
          {!firstDone && assigned.some((c) => c.round === 2) && (
            <p>
              Finish round 1 before marking round 2. Each round is a separate
              reading.
            </p>
          )}
          <button
            className="outline"
            onClick={() => {
              setState((s) => ({
                ...s,
                assignment: {
                  date: today,
                  ids: remainingSchedule(bible, s, today).today.map(
                    (c) => c.id,
                  ),
                },
              }));
              setMessage(
                "Unread chapters have been spread over the remaining scheduled days. Completed marks are unchanged.",
              );
            }}
          >
            Rebalance unread chapters
          </button>
          {!!assigned.length && (
            <Practice
              key={today + assigned.map((c) => c.id).join(",")}
              bible={bible}
              items={assigned}
              edition={state.translation}
            />
          )}
        </>
      )}
      {offset >= 0 && (
        <details className="journey-journal">
          <summary>My daily reflection</summary>
          <label>
            What did I learn?
            <textarea
              aria-label="What did I learn?"
              maxLength={5000}
              value={journal.learn}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  journal: {
                    ...s.journal,
                    [today]: {
                      ...(s.journal[today] || { learn: "", act: "" }),
                      learn: e.target.value,
                    },
                  },
                }))
              }
            />
          </label>
          <label>
            What will I do?
            <textarea
              aria-label="What will I do?"
              maxLength={5000}
              value={journal.act}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  journal: {
                    ...s.journal,
                    [today]: {
                      ...(s.journal[today] || { learn: "", act: "" }),
                      act: e.target.value,
                    },
                  },
                }))
              }
            />
          </label>
          <p className="small-print">
            Saved on this device. Included in your JSON backup.
          </p>
          <details>
            <summary>Earlier reflections</summary>
            {Object.entries(state.journal)
              .filter(([d]) => d !== today)
              .sort(([a], [b]) => b.localeCompare(a))
              .map(([d, j]) => (
                <article key={d}>
                  <h4>{d}</h4>
                  <p>{j.learn}</p>
                  <p>{j.act}</p>
                </article>
              ))}
          </details>
        </details>
      )}
      <details>
        <summary>Celebrations & reading history</summary>
        <p>
          {firstDone ? "First full reading complete! " : ""}
          {all.filter((c) => c.round === 1 && state.marks[c.id]).length >= 595
            ? "Halfway through the first reading—keep taking small steps."
            : ""}
        </p>
        <p>
          {all.filter((c) => c.round === 2 && state.marks[c.id]).length >= 595
            ? "Halfway through the second reading!"
            : ""}
        </p>
        <p>
          {badges.length
            ? badges.join(" · ")
            : "Your first completed book will appear here. Every portion matters."}
        </p>
        <p className="small-print">
          Undo accidental marks below. Undo round 2 before removing any round 1
          marks.
        </p>
        {all
          .filter((c) => state.marks[c.id])
          .map((c) => (
            <div className="journey-chapter" key={c.id}>
              <span>
                {c.label} · Round {c.round} · {state.marks[c.id]}
              </span>
              <button
                className="text-button"
                disabled={
                  c.round === 1 && marked.some((id) => id.startsWith("2:"))
                }
                onClick={() =>
                  setState((s) => {
                    const marks = { ...s.marks };
                    delete marks[c.id];
                    return { ...s, marks };
                  })
                }
              >
                Undo {c.label} round {c.round}
              </button>
            </div>
          ))}
      </details>
      <details>
        <summary>A gentle calendar reminder</summary>
        <label>
          Daily reminder time
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </label>
        <button
          className="outline"
          onClick={() => {
            downloadBlob(
              new Blob([calendarFile(state, time)], {
                type: "text/calendar;charset=utf-8",
              }),
              "abide-bible-journey.ics",
            );
            setMessage(
              "Calendar file downloaded. Import it once into your calendar and check its reminder settings.",
            );
          }}
        >
          Add to calendar
        </button>
        <p className="small-print">
          Uses your calendar's local time. Six-day plans rest every seventh day
          from your start date. Importing repeatedly can duplicate reminders;
          remove the old calendar series first. Calendar alerts depend on your
          calendar settings, not an Abide notification server.
        </p>
      </details>
      <p role="status">{message}</p>
    </section>
  );
}
