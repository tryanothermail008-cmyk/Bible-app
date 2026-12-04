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
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    acceptDownloads: true,
  });
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.APP_URL || "http://localhost:4173");
  await page
    .getByRole("button", {
      name: "Begin my twice-through journey",
      exact: true,
    })
    .waitFor();
  await page.getByLabel("Journey Bible edition").selectOption("kjv");
  await page
    .getByRole("button", {
      name: "Begin my twice-through journey",
      exact: true,
    })
    .click();
  const journey = page.getByRole("region", {
    name: "Twice-through Bible journey",
    exact: true,
  });
  await journey
    .getByRole("button", { name: "Mark morning read", exact: true })
    .waitFor();
  const before = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("abide-journey")),
  );
  assert.ok(before.assignment.ids.length > 0);
  assert.equal(before.translation, "kjv");
  await journey
    .getByRole("button", { name: "Mark morning read", exact: true })
    .click();
  await page.waitForFunction(
    () =>
      Object.keys(JSON.parse(localStorage.getItem("abide-journey")).marks)
        .length > 0,
  );
  const after = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("abide-journey")),
  );
  assert.deepEqual(after.assignment.ids, before.assignment.ids);
  const marked = Object.keys(after.marks).length;
  await journey
    .getByText("Quick quiz · 3 missing words", { exact: true })
    .click();
  await journey.getByLabel("Quiz answer 1").fill("wrong-answer");
  await journey
    .getByRole("button", { name: "Check answers", exact: true })
    .click();
  assert.equal(
    await page.evaluate(
      () =>
        Object.keys(JSON.parse(localStorage.getItem("abide-journey")).marks)
          .length,
    ),
    marked,
  );
  await journey
    .getByText("Remember a verse · hide a little more", { exact: true })
    .click();
  await journey
    .getByRole("button", { name: "Hide more words", exact: true })
    .click();
  assert.match(await journey.locator("blockquote").innerText(), /____/);
  await journey
    .getByRole("button", { name: "Reveal verse", exact: true })
    .click();
  assert.doesNotMatch(await journey.locator("blockquote").innerText(), /____/);
  await journey.getByText("My daily reflection", { exact: true }).click();
  await journey
    .getByLabel("What did I learn?", { exact: true })
    .fill("Small portions help me begin.");
  await journey
    .getByLabel("What will I do?", { exact: true })
    .fill("Return this evening.");
  await journey
    .getByText("A gentle calendar reminder", { exact: true })
    .click();
  await journey.getByLabel("Daily reminder time").fill("08:15");
  const downloadPromise = page.waitForEvent("download");
  await journey
    .getByRole("button", { name: "Add to calendar", exact: true })
    .click();
  const file = await downloadPromise;
  assert.match(await readFile(await file.path(), "utf8"), /T081500/);
  await page
    .getByTestId("offline-state")
    .getByText("Offline reading ready", { exact: true })
    .waitFor({ state: "attached" });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await journey.getByText("My daily reflection", { exact: true }).click();
  assert.equal(
    await journey.getByLabel("What did I learn?", { exact: true }).inputValue(),
    "Small portions help me begin.",
  );
  assert.equal(
    await page.evaluate(
      () =>
        Object.keys(JSON.parse(localStorage.getItem("abide-journey")).marks)
          .length,
    ),
    marked,
  );
  await journey
    .getByRole("button", { name: "Genesis 1 · R1", exact: true })
    .click();
  await page.getByRole("heading", { name: "Genesis 1", exact: true }).waitFor();
  await page
    .locator(".mobile-nav")
    .getByRole("button", { name: "Plans", exact: true })
    .click();
  await journey.waitFor();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page
    .locator(".mobile-nav")
    .getByRole("button", { name: "Saved", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Back up & restore", exact: true })
    .click();
  const backupEvent = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download backup", exact: true })
    .click();
  const backup = await backupEvent,
    raw = await readFile(await backup.path());
  assert.equal(Object.keys(JSON.parse(raw).data.journey.marks).length, marked);
  const second = await browser.newContext({
      viewport: { width: 390, height: 844 },
    }),
    restore = await second.newPage();
  restore.on("dialog", (d) => d.accept());
  restore.on("pageerror", (e) => errors.push(e.message));
  await restore.goto(process.env.APP_URL || "http://localhost:4173");
  await restore
    .getByTestId("offline-state")
    .getByText("Offline reading ready", { exact: true })
    .waitFor({ state: "attached" });
  await restore.waitForFunction(() => !!navigator.serviceWorker.controller);
  await second.setOffline(true);
  await restore
    .locator(".mobile-nav")
    .getByRole("button", { name: "Saved", exact: true })
    .click();
  await restore
    .getByRole("button", { name: "Back up & restore", exact: true })
    .click();
  await restore
    .getByLabel("Choose Abide backup file")
    .setInputFiles({
      name: "journey.json",
      mimeType: "application/json",
      buffer: raw,
    });
  await restore
    .getByRole("button", { name: "Merge backup", exact: true })
    .click();
  await restore
    .getByRole("region", { name: "Twice-through Bible journey", exact: true })
    .waitFor();
  assert.equal(
    await restore.evaluate(
      () =>
        Object.keys(JSON.parse(localStorage.getItem("abide-journey")).marks)
          .length,
    ),
    marked,
  );
  await second.close();
  assert.deepEqual(errors, []);
  await context.close();
  console.log(
    "PASS: mobile journey setup, persistent chapter marks/stable portions, quiz separation, verse memory, journal, ICS download, offline reload and reading navigation.",
  );
} finally {
  await browser.close();
}
