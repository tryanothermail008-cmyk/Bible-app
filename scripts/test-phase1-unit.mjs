import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseReference, inPassage } from "../src/references.js";
const bible = JSON.parse(
  readFileSync(new URL("../public/asv.json", import.meta.url)),
);
assert.deepEqual(parseReference("Jn 3:16–18", bible), {
  b: 42,
  c: 2,
  v: 15,
  endC: 2,
  endV: 17,
});
assert.deepEqual(parseReference("1 Cor 13:4-7", bible), {
  b: 45,
  c: 12,
  v: 3,
  endC: 12,
  endV: 6,
});
assert.equal(parseReference("Psalm 23", bible).endV, 5);
assert.equal(parseReference("John3:16-4:2", bible).endC, 3);
assert.equal(parseReference("Song of Songs 1:1", bible).b, 21);
for (const input of [
  "Jo 3:16",
  "John 0",
  "John 3:0",
  "John 3:999",
  "John 4:1-3:2",
  "John 1:1-20:2",
  "John 99",
])
  assert.throws(() => parseReference(input, bible));
const r = parseReference("John3:16-4:2", bible);
assert.ok(inPassage(r, 42, 2, 15));
assert.ok(inPassage(r, 42, 3, 1));
assert.ok(!inPassage(r, 42, 3, 2));
console.log(
  "PASS: reference aliases, ranges, validation, ambiguous names and selection bounds.",
);
const { validateBackup } = await import("../src/backup.js");
const library = {
  asv: bible,
  kjv: JSON.parse(readFileSync(new URL("../public/kjv.json", import.meta.url))),
  oycb: JSON.parse(
    readFileSync(new URL("../public/oycb.json", import.meta.url)),
  ),
};
const valid = {
  app: "abide",
  schema: 1,
  data: {
    saved: { "0:0:0": { b: 0, c: 0, v: 0, note: "note", highlight: true } },
    prayers: [{ id: 1, text: "prayer", answered: false }],
  },
  messages: [],
};
assert.equal(validateBackup(valid, library).data.prayers.length, 1);
for (const data of [
  { ...valid, schema: 999 },
  { ...valid, data: { position: [999, 0] } },
  { ...valid, data: { settings: { size: 999, dark: false } } },
  {
    ...valid,
    data: {
      prayers: [
        { id: 1, text: "x", answered: false },
        { id: 1, text: "y", answered: true },
      ],
    },
  },
  JSON.parse(
    '{"app":"abide","schema":1,"data":{"__proto__":{}},"messages":[]}',
  ),
])
  assert.throws(() => validateBackup(data, library));
const record = {
  metadata: {
    id: "test-id",
    title: "test",
    speaker: "",
    language: "en",
    mime: "audio/webm",
    created: 1,
    duration: 1,
    segments: [],
    chunks: 1,
    bytes: 3,
    status: "saved",
  },
  includesAudio: true,
  audio: ["YWJj"],
};
assert.equal(
  validateBackup({ ...valid, messages: [record] }, library).bytes,
  3,
);
assert.throws(() =>
  validateBackup(
    { ...valid, messages: [{ ...record, audio: ["!!!"] }] },
    library,
  ),
);
assert.throws(() =>
  validateBackup(
    {
      ...valid,
      messages: [{ ...record, metadata: { ...record.metadata, bytes: 4 } }],
    },
    library,
  ),
);
assert.throws(() =>
  validateBackup({ ...valid, messages: [record, record] }, library),
);
console.log(
  "PASS: backup schema/version, prototype keys, reference/preferences bounds, duplicate IDs, base64 and chunk byte validation.",
);
const { emptyStudy, validStudy, studyMarkdown } =
  await import("../src/sermon.js");
const study = {
  ...emptyStudy(),
  summary: "Personal notes",
  bookmarks: [{ id: "a", label: "Opening", at: 0 }],
};
assert.ok(validStudy(study, 1));
assert.ok(
  !validStudy({ ...study, bookmarks: [{ id: "a", label: "Late", at: 2 }] }, 1),
);
assert.ok(
  !validStudy(
    { ...study, bookmarks: [...study.bookmarks, ...study.bookmarks] },
    1,
  ),
);
assert.ok(!validStudy({ ...study, summary: 42 }, 1));
assert.ok(
  !validStudy({ ...study, bookmarks: [{ id: "a", label: "Bad", at: NaN }] }, 1),
);
const studyBackup = {
  ...valid,
  messages: [{ ...record, metadata: { ...record.metadata, study } }],
};
assert.deepEqual(
  validateBackup(studyBackup, library).messages[0].metadata.study,
  study,
);
assert.throws(() =>
  validateBackup(
    {
      ...valid,
      messages: [
        {
          ...record,
          metadata: { ...record.metadata, study: { ...study, actions: [] } },
        },
      ],
    },
    library,
  ),
);
assert.match(
  studyMarkdown({ title: "Sermon" }, study, String),
  /Personal notes, not a verbatim transcript/,
);
console.log(
  "PASS: sermon study validation, timestamp bounds, duplicate bookmarks and backup roundtrip.",
);
const { findMessages } = await import("../src/message-search.js");
const searchable = [
  {
    id: "1",
    title: "Ìfẹ́",
    speaker: "Pastor A",
    created: 1,
    duration: 20,
    chunks: 1,
    status: "saved",
    segments: [{ text: "Hope for today" }],
    study: {
      ...emptyStudy(),
      actions: "Read John",
      bookmarks: [{ label: "Opening prayer" }],
    },
  },
  {
    id: "2",
    title: "Peace",
    speaker: "Pastor B",
    created: 2,
    duration: 10,
    chunks: 0,
    status: "interrupted",
    document: "Grace",
  },
];
assert.equal(findMessages(searchable, "ife hope")[0].id, "1");
assert.equal(findMessages(searchable, "opening prayer")[0].id, "1");
assert.equal(findMessages(searchable, "read john", "study")[0].id, "1");
assert.equal(findMessages(searchable, "", "interrupted")[0].id, "2");
assert.equal(findMessages(searchable, "", "audio").length, 1);
assert.equal(findMessages(searchable, "", "all", "oldest")[0].id, "1");
assert.equal(findMessages(searchable, "", "all", "longest")[0].id, "1");
assert.equal(findMessages(searchable, "absent").length, 0);
assert.deepEqual(
  searchable.map((m) => m.id),
  ["1", "2"],
);
console.log(
  "PASS: local message search, accent folding, bookmarks, study/audio/status filters and sorting without mutation.",
);

const {comfortSettings, validComfortSettings} = await import('../src/reading-comfort.js');
assert.equal(comfortSettings({}).font,'serif');
assert.equal(validComfortSettings({}),true);
assert.equal(validComfortSettings({font:'sans',spacing:2.2,width:'narrow',contrast:true}),true);
for (const invalid of [{font:'bad'},{spacing:0},{width:'enormous'},{contrast:'yes'}]) assert.equal(validComfortSettings(invalid),false);
console.log('PASS: reading comfort defaults and optional backup preference bounds.');
const {validReadingPositions} = await import('../src/reading-positions.js');
assert.equal(validReadingPositions({}),true);
assert.equal(validReadingPositions({commentary:'Psalm 23',personal:{kind:'0',index:2,title:'Private',count:10}}),true);
assert.equal(validReadingPositions({personal:{kind:'0',index:-1,title:'Private',count:10}}),false);
assert.equal(validReadingPositions({unrecognized:1}),false);
console.log('PASS: bounded reading-position backup validation.');
