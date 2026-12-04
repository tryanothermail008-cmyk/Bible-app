import assert from "node:assert/strict";
import { runLocalSearch } from "../src/local-search.js";
const source = {
  library: {
    asv: [{ name: "Test", chapters: [["Love one another", "Ìfẹ́ ni"]] }],
  },
  hymns: [{ title: "Love hymn", lyrics: "Love and mercy", author: "Writer" }],
  saved: { one: { bookName: "Test", c: 0, v: 0, note: "Love note" } },
  notebooks: [{ title: "Study", body: "Love study", tags: ["mercy"] }],
  prayers: [{ text: "Love prayer" }],
  messages: [{ title: "Sermon", document: "Love transcript" }],
  personal: {
    books: [{ title: "Private book", pages: [{ page: 1, text: "Love page" }] }],
  },
};
assert.equal((await runLocalSearch(source, "love")).rows.length, 7);
assert.equal((await runLocalSearch(source, "ife")).rows.length, 1);
assert.equal(
  (await runLocalSearch(source, "love mercy", { category: "Hymns" })).rows
    .length,
  1,
);
assert.equal(
  (await runLocalSearch(source, "love", { category: "Personal library" }))
    .rows[0].title,
  "Private book — PDF page 1",
);
assert.equal(
  (await runLocalSearch(source, "love", { limit: 2 })).truncated,
  true,
);
assert.equal((await runLocalSearch(source, "  ")).rows.length, 0);
const controller = new AbortController();
controller.abort();
await assert.rejects(
  runLocalSearch(source, "love", { signal: controller.signal }),
  { name: "AbortError" },
);
console.log(
  "PASS: multi-store search, category filters, all-term matching, Yoruba folding, caps, empty query and cancellation.",
);
