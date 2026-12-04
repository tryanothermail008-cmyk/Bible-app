# A whole-Bible habit: two readings in 365 days

## Product goal

Help someone who rarely studies enjoy short, active Bible study and self-report reading all 1,189 chapters in each of two separate rounds within 365 calendar days of their chosen start date. Quiz performance is not completion evidence. Engagement and enjoyment are hypotheses to test with users, not established outcomes.

The first implementation is on **Today**, before the daily verse, and on **Plans**, before the optional shorter plans. It uses the verified ASV, KJV or OYCB bundles. The chosen edition is fixed for the journey so word counts and questions remain consistent. Existing Bible, message and other study tools remain available.

## Scheduling

- Daily rhythm: 182 reading days per round, 364 total, plus one spare day.
- Six-day rhythm: 156 reading days per round, 312 total. Every seventh day from the start date is a rest day; the 365th day is spare.
- Canonical book/chapter order. Chapters are never split or dropped. Cumulative word targets, rather than equal chapter counts, determine whole-chapter boundaries. Some days and portions necessarily differ significantly in chapter count, especially around very long chapters.
- Each day's assignment is split into morning, afternoon and evening by the same word-balancing method. Typical portions are about 2–3 chapters, not a hard cap.
- Round 1 targets day 182; round 2 targets day 364. Round-2 marks are locked until all round-1 chapters are marked. Opening a chapter never marks it automatically. Marks can be undone; remove round-2 marks first before undoing round 1.
- The day's assignment stays stable while checking chapters. On a new local calendar day, remaining chapters are rebalanced over remaining scheduled days. **Rebalance unread chapters** requests that explicitly. No unread chapter is skipped because its original date passed.
- If round 1 is late beyond its target, all unread chapters from both rounds are spread over the remaining slots. After scheduled days expire, a manageable seven-chapter continuation is offered and the missed original target is explicitly disclosed, not silently extended.
- A completed journey meets the goal only when all 2,378 separate marks are dated within the original 365-day window. Finishing later is still celebrated, but not represented as meeting the deadline.

Word counts use Unicode letter/number tokens; these are approximate, especially across languages. The original 20–30 minute guide is shown during setup, and actual assignments show a 150–250 words/minute range. Quizzes and journal writing add time. Neither estimate is a promise.

## Day-one study tools

- Three missing-word questions selected deterministically from assigned verses, with references and source edition. Answers reconstruct the exact stored verse. Feedback is private and does not modify reading marks. Very small custom catch-up allocations can supply fewer than three eligible verses; the full standard schedules have three questions on every reading day.
- Verse memory progressively hides words in one assigned verse; reveal the text to check. No AI rewriting or invented quotations.
- Daily journal: “What did I learn?” and “What will I do?” Device-local autosave, earlier reflections, maximum 5,000 characters per answer.
- Book-completion badges for each round, halfway milestones and full-reading celebrations. No public rankings, spiritual scores, punitive streaks or repeated alerts. Optional streaks are not implemented in this increment.
- Calendar export: a local-time `.ics` event with 364 daily occurrences or 312 occurrences excluding the weekly rest day. A display alarm is requested; calendar applications control import and alert behavior. Import once to avoid duplicates. No notification server or web push.

## Progress and return experience

Displays round, marks out of 2,378, unique days with reading marks or nonempty reflections, and ahead/on-track/behind relative to the original word-weighted schedule. Finish forecast extrapolates recorded chapter marks per elapsed calendar day and is explicitly an estimate. Today's actual word count, remaining chapters per scheduled day and a warning above ten chapters/day make increased catch-up workload visible.

“Good to see you. Continue where you stopped.” One portion counts as showing up; it never clears the rest of the day's assignment. Calendar reminders are optional.

## Storage and backup

Stored under `abide-journey` in localStorage. Chapter IDs include round, book and chapter; completion dates use local calendar dates. A live tab checks for date changes every minute and on focus.

JSON backups include the journey, frozen daily assignment, marks and journal. Validators check known chapter IDs, dates and round order. A restore imports a journey only when there is no existing journey: an existing journey is retained as a whole rather than mixing potentially different start dates, rhythms or editions. Export both devices before restoring. This is not multi-tab synchronization; avoid editing the same journey in several tabs.

## PDF extraction delivered separately

Tool: **pypdf 7.2.0**, BSD-3-Clause, https://github.com/py-pdf/pypdf. Reproducible extraction script: `scripts/extract-bible-pdfs.py`.

| User-supplied PDF | Pages | Extracted characters | Pages with no extracted text |
|---|---:|---:|---|
| AMPLIFIED BIBLE_compressed.pdf | 2,505 | 4,845,721 | 117, 497, 926, 2122 |
| nkjv_compressed.pdf | 5,646 | 4,184,779 | None |

Outputs in ignored `private-imports/`: `AMPLIFIED_BIBLE_compressed.txt`, `nkjv_compressed.txt`, per-page `.pages.jsonl` files and `.report.json` provenance reports with source hashes. Extraction preserves raw PDF wording and page boundaries; it does not repair ligatures, infer absent text or claim reliable verse alignment. Empty extraction can mean a blank page or image-only content; review is still needed.

These outputs are **not** app-ready chapter/verse bundles. The Amplified edition, conversion completeness, numbering and public redistribution permission remain unresolved. No PDF or extracted Bible text is committed, placed under `public/`, or deployed. The full Open Heavens devotional integration also remains pending authorization and a supported content source.

## Verification and remaining work

`npm run test:journey` verifies every standard reading day across three editions and two rhythms: exactly 2,378 unique chapter readings, round boundaries, 364/312 reading-day counts, weekly rest, portion coverage, all generated quiz answers against the stored verses, catch-up, date math, calendar generation, round-order validation and backup schema.

Chromium tests cover mobile setup, stable portions, marks, quiz isolation, memory controls, reflections, calendar download, chapter navigation, offline reload and actual offline backup restoration into another browser profile. The existing data, unit, reader, translation, installation, offline, messages and phase1 suites also pass.

Still required: real-calendar imports (including daylight-saving behavior), screen-reader usability, long-term/multi-tab storage behavior, large catch-up usability and engagement testing with people who rarely study. Later games, licensed videos, group accounts/moderation and offline ASR are not implemented. The new journey is not yet deployed; it should be reviewed before the next release.
