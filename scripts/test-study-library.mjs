import { chromium } from "@playwright/test";
import binary from "@sparticuz/chromium";
import { inflate } from "../node_modules/@sparticuz/chromium/build/lambdafs.js";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
await inflate(
  new URL(
    "../node_modules/@sparticuz/chromium/bin/al2023.tar.br",
    import.meta.url,
  ).pathname,
);
process.env.LD_LIBRARY_PATH = join(tmpdir(), "al2023", "lib");
const browser = await chromium.launch({
  executablePath: await binary.executablePath(),
  args: binary.args,
  headless: true,
});
const { hymns, searchHymns, concordance } = await import("../src/hymns.js");
assert.equal(hymns.length, 62);
assert.equal(new Set(hymns.map((h) => h.id)).size, 62);
for (const h of hymns) {
  assert.ok(h.lyrics.startsWith("Verse 1"));
  assert.ok(!h.lyrics.includes("Scripture References (KJV)"));
  assert.ok(!h.lyrics.includes("History\n"));
}
assert.equal(searchHymns("Newton grace")[0].id, "amazing-grace");
assert.equal(searchHymns("xyz").length, 0);
const sample = [
  {
    name: "Test",
    chapters: [["Love love beloved.", "Ìfẹ́ ni.", "Love is patient."]],
  },
];
assert.equal(concordance(sample, "love").occurrences, 3);
assert.equal(concordance(sample, "love").rows.length, 2);
assert.equal(concordance(sample, "ife").occurrences, 1);
assert.ok(concordance(sample, "two words").invalid);
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    acceptDownloads: true,
  });
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:4173");
  await page
    .getByTestId("offline-state")
    .getByText("Offline reading ready", { exact: true })
    .waitFor({ state: "attached" });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  assert.equal(await page.getByTestId("offline-state").isVisible(), false);
  assert.equal(
    await page
      .getByRole("button", { name: "Offline readiness", exact: true })
      .isVisible(),
    false,
  );
  // Optional pack: download while online, then reopen from its own cache offline.
  await page
    .locator(".mobile-nav")
    .getByRole("button", { name: "Apps", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reference library", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Download & open Strong’s Greek Dictionary",
      exact: true,
    })
    .click();
  await page.getByLabel("Search this resource", { exact: true }).fill("G26");
  await page.getByRole("button", { name: "Find entries", exact: true }).click();
  await page.getByRole("button", { name: /^G26 ·/ }).click();
  assert.match(
    await page.locator(".reference-library .search-full-text").innerText(),
    /love/i,
  );
  await page
    .getByRole("button", { name: "Back to entries", exact: false })
    .click();
  await page
    .getByRole("button", { name: "All resources", exact: false })
    .click();
  await context.setOffline(true);
  await page
    .getByRole("button", {
      name: "Open Strong’s Greek Dictionary",
      exact: true,
    })
    .click();
  await page.getByLabel("Search this resource", { exact: true }).waitFor();
  await page
    .getByRole("button", { name: "All resources", exact: false })
    .click();
  await page
    .getByRole("button", {
      name: "Remove Strong’s Greek Dictionary",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", {
      name: "Download & open Strong’s Greek Dictionary",
      exact: true,
    })
    .waitFor();
  await page.getByRole("button", { name: "HYMN", exact: true }).click();

  await page
    .locator(".mobile-nav")
    .getByRole("button", { name: "Apps", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Search everything", exact: true })
    .click();
  await page
    .getByLabel("Search all local content", { exact: true })
    .fill("wretch");
  await page
    .getByLabel("Search category", { exact: true })
    .selectOption("Hymns");
  await page
    .getByRole("button", { name: "Search this device", exact: true })
    .click();
  await page
    .locator(".local-search-results button")
    .filter({ hasText: "Amazing Grace" })
    .click();
  assert.match(await page.locator(".search-full-text").innerText(), /wretch/);
  assert.equal(await page.locator(".local-search-results").count(), 0);
  await page
    .getByRole("button", { name: "Back to search results", exact: false })
    .click();
  assert.equal(
    await page
      .getByLabel("Search all local content", { exact: true })
      .inputValue(),
    "wretch",
  );
  assert.equal(
    await page
      .locator(".local-search-results button")
      .first()
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await page.getByRole("button", { name: "HYMN", exact: true }).click();
  await page
    .getByRole("button", { name: "Devotional builder", exact: true })
    .click();
  await page
    .getByLabel("Session title", { exact: true })
    .fill("Quiet morning session");
  await page
    .getByLabel("My devotional reflection", { exact: true })
    .fill("A private reflection for today");
  await page
    .getByRole("button", { name: "Preview devotional", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Save session to notebooks", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Session saved", exact: true })
    .waitFor();
  const sessions = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("abide-notebooks")),
  );
  assert.equal(sessions.at(-1).folder, "Devotional sessions");
  assert.match(sessions.at(-1).body, /A private reflection for today/);
  await page
    .getByRole("button", { name: "Search everything", exact: true })
    .click();
  await page
    .getByLabel("Search all local content", { exact: true })
    .fill("Quiet morning session");
  await page
    .getByLabel("Search category", { exact: true })
    .selectOption("Notebooks");
  await page
    .getByRole("button", { name: "Search this device", exact: true })
    .click();
  await page
    .locator(".local-search-results button")
    .filter({ hasText: "Quiet morning session" })
    .waitFor();
  await page.getByRole("button", { name: "HYMN", exact: true }).click();
  await page.getByLabel("Search hymns", { exact: true }).fill("wretch");
  await page
    .getByRole("button", { name: "Amazing Grace", exact: false })
    .click();
  assert.match(await page.locator(".hymn-text").innerText(), /John Newton/);
  assert.equal(
    await page
      .getByRole("heading", { name: "Amazing Grace", exact: true })
      .evaluate((el) => el === document.activeElement),
    true,
  );

  await page
    .getByRole("button", { name: "Save favourite", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Add to worship set", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Present one stanza", exact: true })
    .click();
  assert.equal(
    (await page.locator(".hymn-text .stanza-hidden").count()) > 0,
    true,
  );
  await page.getByRole("button", { name: "Next stanza", exact: true }).click();
  assert.match(await page.locator(".hymn-text").innerText(), /Stanza 2 of/);
  await page
    .getByRole("button", { name: "Show full hymn", exact: true })
    .click();
  assert.equal(await page.locator(".hymn-text .stanza-hidden").count(), 0);
  const choices = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("abide-hymns")),
  );
  assert.ok(choices.favorites.includes("amazing-grace"));
  assert.ok(choices.set.includes("amazing-grace"));
  assert.equal(choices.recent[0], "amazing-grace");

  assert.equal(await page.locator(".hymn-list").count(), 0);
  assert.equal(
    await page.getByLabel("Search hymns", { exact: true }).count(),
    0,
  );
  await page
    .getByRole("button", { name: "Back to hymns", exact: false })
    .click();
  assert.equal(
    await page.getByLabel("Search hymns", { exact: true }).inputValue(),
    "wretch",
  );
  assert.equal(await page.locator(".hymn-reading-page").count(), 0);
  await page
    .getByRole("button", { name: "Amazing Grace", exact: false })
    .click();

  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download hymn text" }).click();
  const file = await event;
  assert.match(await readFile(await file.path(), "utf8"), /Amazing grace/);
  await page.getByRole("button", { name: "Concordance", exact: true }).click();
  await page.getByLabel("Concordance word", { exact: true }).fill("grace");
  await page.getByRole("button", { name: "Find word occurrences" }).click();
  assert.ok((await page.locator(".concordance-result").count()) > 0);
  await page.getByRole("button", { name: "Next results", exact: true }).click();
  await page
    .getByRole("button", { name: "Previous results", exact: true })
    .click();
  await page.locator(".concordance-result button").first().click();
  assert.equal(await page.locator(".passage-selected").count(), 1);
  await page
    .locator(".mobile-nav")
    .getByRole("button", { name: "Apps", exact: true })
    .click();
  await page.getByRole("button", { name: "Documentary", exact: true }).click();
  await page.getByLabel("Search documentary resources").fill("Jesus");
  assert.equal(await page.locator(".hymn-text").count(), 1);
  assert.equal(
    await page
      .getByRole("link", { name: "Open publisher website (online)" })
      .getAttribute("href"),
    "https://www.pbs.org/wgbh/frontline/documentary/showsreligion/",
  );
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.getByRole("button", { name: "HYMN", exact: true }).click();
  await page.getByLabel("Search hymns", { exact: true }).fill("");
  assert.equal(await page.locator(".hymn-list button").count(), 62);
  await page.getByLabel("Search hymns", { exact: true }).fill("Old Rugged");
  await page
    .getByRole("button", { name: "The Old Rugged Cross", exact: false })
    .click();
  assert.match(
    await page.locator(".hymn-text").innerText(),
    /old rugged cross/i,
  );
  await page.getByRole("button", { name: "Commentary", exact: true }).click();
  await page.getByLabel("Search commentary", { exact: true }).fill("grace");
  await page
    .getByRole("button", {
      name: "Grace and a life of good works",
      exact: false,
    })
    .click();
  assert.equal(
    await page.getByLabel("Search commentary", { exact: true }).count(),
    0,
  );
  await page
    .getByRole("button", { name: "Back to commentary", exact: false })
    .click();
  assert.equal(
    await page.getByLabel("Search commentary", { exact: true }).inputValue(),
    "grace",
  );
  await page
    .getByRole("button", { name: "Continue commentary:", exact: false })
    .click();
  assert.equal(await page.locator(".commentary-reader").count(), 1);
  await page
    .getByRole("button", {
      name: "Read passage: Ephesians 2:1–10",
      exact: true,
    })
    .click();
  await page
    .getByRole("heading", { name: "Ephesians 2", exact: true })
    .waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: hymn search/download, whole-word counts, Yoruba folding, offline mobile library, concordance pagination/verse navigation and documentary filtering.",
  );
} finally {
  await browser.close();
}
