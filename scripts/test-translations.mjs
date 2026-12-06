import { chromium } from "@playwright/test";
import binary from "@sparticuz/chromium";
import { inflate } from "../node_modules/@sparticuz/chromium/build/lambdafs.js";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(process.env.TEST_URL || "http://localhost:4173");
await page
  .getByRole("heading", { name: "A little closer, every day." })
  .waitFor();
// Legacy ASV bookmarks must retain their edition when switching translations.
await page.evaluate(() =>
  localStorage.setItem(
    "abide-saved",
    JSON.stringify({
      "0:0:0": { b: 0, c: 0, v: 0, note: "Legacy ASV note", highlight: true },
    }),
  ),
);
await page.reload();
await page
  .locator("nav")
  .getByRole("button", { name: "Bible", exact: true })
  .click();
async function choose(code) {
  await page.getByLabel("Choose translation", { exact: true }).click();
  await page.getByRole("button", { name: "Read " + code, exact: true }).click();
}
await choose("KJV");
await page.getByLabel("Chapter", { exact: true }).selectOption("2");
await page.locator(".verse").nth(15).click();
await page
  .getByRole("heading", { name: "John 3:16 · KJV", exact: true })
  .waitFor();
assert.ok(
  (await page.locator(".modal blockquote").textContent()).includes(
    "only begotten Son",
  ),
);
await page.getByLabel("Your reflection").fill("KJV note only");
await page.getByRole("button", { name: "Highlight", exact: true }).click();
await choose("OYCB");
assert.equal(await page.locator(".highlighted").count(), 0);
assert.ok(
  (await page.locator(".verse").nth(15).textContent()).includes(
    "Ọlọ́run fẹ́ aráyé",
  ),
);
await page.locator(".verse").nth(15).click();
assert.equal(await page.getByLabel("Your reflection").inputValue(), "");
await page.getByLabel("Your reflection").fill("Yoruba note only");
await page.getByRole("button", { name: "Save", exact: true }).click();
await page.locator("nav").getByRole("button", { name: /Saved/ }).click();
assert.equal(await page.locator(".saved-card").count(), 3);
assert.ok(
  (
    await page
      .locator(".saved-card")
      .filter({ hasText: "Legacy ASV note" })
      .locator("blockquote")
      .textContent()
  ).includes("the heavens"),
);
await page
  .locator(".saved-card")
  .filter({ hasText: "KJV note only" })
  .getByRole("button", { name: "Edit reflection", exact: true })
  .click();
await page
  .getByRole("heading", { name: "John 3:16 · KJV", exact: true })
  .waitFor();
assert.equal(
  await page.getByLabel("Your reflection").inputValue(),
  "KJV note only",
);
await page.getByRole("button", { name: "Close", exact: true }).click();
await page
  .locator(".saved-card")
  .filter({ hasText: "Yoruba note only" })
  .locator(".reference")
  .click();
await page.getByLabel("Search Bible", { exact: true }).click();
await page.getByLabel("Search Scripture").fill("Olorun fe araye");
await page.waitForFunction(
  () => document.querySelectorAll(".search-results button").length > 0,
);
assert.ok(
  (await page.locator(".search-results").textContent()).includes("3:16"),
);
await page.getByRole("button", { name: "Close", exact: true }).click();
await page.getByLabel("Choose translation", { exact: true }).click();
assert.equal(await page.locator(".license-status").count(), 7);
for (const code of ["NKJV", "MSG", "GNT", "AMP", "NLT", "GW", "ERV"]) {
  const entry = page
    .locator(".translation-entry")
    .filter({ hasText: new RegExp("^" + code + " ·") });
  assert.equal(await entry.count(), 1);
  assert.equal(await entry.getByRole("button").count(), 0);
}
await page.setViewportSize({ width: 390, height: 844 });
assert.ok(
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
);
await page.screenshot({
  path: "test-results/translations-mobile.png",
  fullPage: true,
});
await page.getByRole("button", { name: "Close", exact: true }).click();
await page.evaluate(async () => {
  await navigator.serviceWorker.ready;
});
await page.waitForFunction(() => !!navigator.serviceWorker.controller);
await context.setOffline(true);
await page.reload();
await page
  .locator(".mobile-nav")
  .getByRole("button", { name: "Bible", exact: true })
  .click();
assert.equal(
  await page.getByLabel("Choose translation", { exact: true }).textContent(),
  "OYCB ▾",
);
assert.ok(
  (await page.locator(".verse").nth(15).textContent()).includes("Ọlọ́run"),
);
await choose("KJV");
assert.ok(
  (await page.locator(".verse").nth(15).textContent()).includes(
    "only begotten Son",
  ),
);
await choose("ASV");
assert.ok(
  (await page.locator(".verse").nth(15).textContent()).includes(
    "only begotten Son",
  ),
);
for (const code of ["BSB", "DARBY", "YLT"]) {
  await choose(code);
  await page.getByLabel("Book", { exact: true }).selectOption("42");
  await page.getByLabel("Chapter", { exact: true }).selectOption("2");
  assert.equal(await page.getByText("Select a verse to read",{exact:true}).isVisible(),true);
  assert.equal(await page.getByTestId("offline-state").isVisible(),false);
  await page.getByLabel("Verse", { exact: true }).selectOption("15");
  assert.equal(
    await page
      .locator("#verse-15")
      .evaluate((el) => el.classList.contains("passage-selected")),
    true,
  );
  await page.waitForFunction(() => {
    const r = document.getElementById("verse-15").getBoundingClientRect();
    return r.top >= 0 && r.top < innerHeight;
  });
  await page.getByLabel("Chapter", { exact: true }).selectOption("3");
  assert.equal(
    await page.getByLabel("Verse", { exact: true }).inputValue(),
    "",
  );
}
assert.deepEqual(errors, []);
console.log(
  "PASS: actual KJV/OYCB wording, legacy ASV migration compatibility, edition-specific notes/highlights, saved edition reopening, accent-insensitive Yoruba search, unavailable edition labels, mobile layout, persisted selection and offline switching.",
);
await browser.close();
