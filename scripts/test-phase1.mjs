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
  args: [
    ...binary.args,
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
  headless: true,
});
const context = await browser.newContext({
  permissions: ["microphone"],
  viewport: { width: 1440, height: 1050 },
  acceptDownloads: true,
});
await context.addInitScript(() => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
  };
  Object.defineProperty(window, "speechSynthesis", {
    value: {
      getVoices: () => [{ lang: "en-US", localService: true }],
      cancel: () => {
        window.cancelled = true;
      },
      speak: (s) => window.spoken.push(s),
      pause: () => {
        window.paused = true;
      },
      resume: () => {
        window.paused = false;
      },
    },
  });
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("dialog", (d) => d.accept());
const url = process.env.TEST_URL || "http://localhost:4173";
await page.goto(url);
await page
  .getByRole("heading", { name: "A little closer, every day." })
  .waitFor();
const nav = (n) =>
  page.locator("nav").getByRole("button", { name: n, exact: true });
await nav("Bible").click();
await page.getByLabel("Go to a passage", { exact: true }).fill("Jn 3:16–18");
await page.getByRole("button", { name: "Go", exact: true }).click();
assert.equal(await page.locator(".passage-selected").count(), 3);
await page
  .getByRole("button", { name: "Compare editions", exact: true })
  .click();
assert.ok(
  (await page.locator(".compare-reader").textContent()).includes("Ọlọ́run"),
);
await page.getByLabel("Book", { exact: true }).selectOption("63");
assert.equal(await page.locator(".compare-row").count(), 15);
assert.ok(
  (await page.locator(".compare-row").last().textContent()).includes(
    "not supplied",
  ),
);
await page.getByRole("button", { name: "Single edition", exact: true }).click();
await page.getByLabel("Go to a passage", { exact: true }).fill("Jn 3:16");
await page.getByRole("button", { name: "Go", exact: true }).click();
await page.locator("#verse-15").click();
await page.getByLabel("Your reflection").fill("Phase one saved reflection");
await page.getByRole("button", { name: "Save", exact: true }).click();
await page.locator("#verse-15").click();
await page
  .getByRole("button", { name: "Add linked study note", exact: true })
  .click();
await page
  .getByLabel("Study note title", { exact: true })
  .fill("A study in love");
await page
  .getByLabel("Study reflection", { exact: true })
  .fill("God’s love meets us here.");
await page
  .getByLabel("Tags (comma-separated)", { exact: true })
  .fill("love, gospel");
await page
  .getByRole("button", { name: "Save study note", exact: true })
  .click();
await page.getByLabel("Search notebooks", { exact: true }).fill("gospel");
assert.equal(await page.locator(".notebooks .saved-card").count(), 1);
await page.locator(".notebooks .reference").click();
await page.getByRole("heading", { name: "John 3", exact: true }).waitFor();
assert.equal(await page.locator(".passage-selected").count(), 1);
await page.getByRole("button", { name: "Listen", exact: true }).click();
await page
  .getByRole("button", { name: "Listen to chapter", exact: true })
  .click();
assert.equal(await page.locator("#verse-0.audio-active").count(), 1);
await page.getByLabel("Reading speed").selectOption("1.25");
await page.evaluate(() => window.spoken[0].onend());
assert.equal(await page.evaluate(() => window.spoken[1].rate), 1.25);
await page.getByRole("button", { name: "Pause reading", exact: true }).click();
assert.ok(await page.evaluate(() => window.paused));
await page.getByRole("button", { name: "Resume reading", exact: true }).click();
await page.getByRole("button", { name: "Stop reading", exact: true }).click();
assert.equal(await page.locator(".audio-active").count(), 0);
await page.evaluate(() => {
  window.sleepCallbacks = [];
  const original = window.setTimeout.bind(window);
  window.setTimeout = (fn, ms, ...args) => {
    if (ms === 300000) window.sleepCallbacks.push(fn);
    return original(fn, ms, ...args);
  };
});
await page.getByLabel("Reading sleep timer").selectOption("5");
await page
  .getByRole("button", { name: "Listen to chapter", exact: true })
  .click();
assert.equal(await page.evaluate(() => window.sleepCallbacks.length), 1);
await page.evaluate(() => window.sleepCallbacks[0]());
await page.locator(".audio-active").waitFor({ state: "hidden" });
await nav("Messages").click();
await page
  .getByLabel("Message title", { exact: true })
  .fill("Portable recording");
await page.getByLabel("I have permission", { exact: false }).check();
await page
  .getByRole("button", { name: "Start recording", exact: true })
  .click();
await page.getByRole("button", { name: "Pause", exact: true }).waitFor();
await page.waitForTimeout(800);
await page.getByRole("button", { name: "Stop & save", exact: true }).click();
await page.getByRole("button", { name: "Save edits", exact: true }).waitFor();
await page
  .getByLabel("Formatted transcript (editable Markdown)", { exact: false })
  .fill("# Portable\n\nBackup transcript");
await page.getByRole("button", { name: "Save edits", exact: true }).click();
await page
  .getByLabel("Personal summary", { exact: true })
  .fill("My own summary, not generated");
await page.getByLabel("Scripture references to verify").fill("John 3:16");
await page.getByLabel("Key takeaways").fill("Review the source");
await page.getByLabel("Action steps").fill("Read the passage tomorrow");
await page.getByLabel("Bookmark label", { exact: true }).fill("Opening");
await page.getByRole("button", { name: "Add bookmark", exact: true }).click();
await page
  .getByRole("button", { name: "Save study notes", exact: true })
  .click();
await page
  .getByText("Study notes saved on this device.", { exact: true })
  .waitFor();
assert.equal(
  await page
    .getByLabel("Formatted transcript (editable Markdown)", { exact: false })
    .inputValue(),
  "# Portable\n\nBackup transcript",
);

await page.locator("nav").getByRole("button", { name: /Saved/ }).click();
await page
  .getByRole("button", { name: "Back up & restore", exact: true })
  .click();
const promised = page.waitForEvent("download");
await page
  .getByRole("button", { name: "Download backup", exact: true })
  .click();
const download = await promised;
const raw = await readFile(await download.path());
const archive = JSON.parse(raw);
assert.equal(archive.data.notebooks.length, 1);
assert.equal(archive.messages.length, 1);
assert.ok(archive.messages[0].audio.length > 0);
assert.ok(archive.messages[0].metadata.bytes > 0);
await page.getByLabel("Encrypt backup with a password").check();
await page
  .getByLabel("Backup password (at least 12 characters)", { exact: true })
  .fill("private backup test passphrase");
await page
  .getByLabel("Confirm backup password", { exact: true })
  .fill("private backup test passphrase");
const protectedDownload = page.waitForEvent("download");
await page
  .getByRole("button", { name: "Download backup", exact: true })
  .click();
const protectedBytes = await readFile(await (await protectedDownload).path());
assert.equal(JSON.parse(protectedBytes).app, "abide-encrypted-backup");
assert.ok(!protectedBytes.toString().includes("Backup transcript"));
await page
  .getByLabel("Choose Abide backup file")
  .setInputFiles({
    name: "encrypted.json",
    mimeType: "application/json",
    buffer: protectedBytes,
  });
await page.getByText("This backup is encrypted.", { exact: false }).waitFor();
await page
  .getByLabel("Password for encrypted backup", { exact: true })
  .fill("incorrect passphrase here");
await page
  .getByRole("button", {
    name: "Inspect / unlock selected backup",
    exact: true,
  })
  .click();
await page.getByText("Could not unlock backup:", { exact: false }).waitFor();
assert.equal(
  await page.getByRole("button", { name: "Merge backup", exact: true }).count(),
  0,
);
await page
  .getByLabel("Password for encrypted backup", { exact: true })
  .fill("private backup test passphrase");
await page
  .getByRole("button", {
    name: "Inspect / unlock selected backup",
    exact: true,
  })
  .click();
await page
  .getByRole("heading", { name: "Review before restoring", exact: true })
  .waitFor();
assert.equal(
  await page
    .getByLabel("Password for encrypted backup", { exact: true })
    .inputValue(),
  "",
);

await page.getByLabel("Choose Abide backup file").setInputFiles({
  name: "bad.json",
  mimeType: "application/json",
  buffer: Buffer.from(
    '{"app":"abide","schema":1,"data":{"__proto__":{}},"messages":[]}',
  ),
});
await page
  .getByText(
    "This file is not a valid supported Abide backup. Nothing was restored.",
    { exact: true },
  )
  .waitFor();
assert.equal(
  await page.getByRole("button", { name: "Merge backup", exact: true }).count(),
  0,
);
// Restore into a second profile while offline, including real encoded audio chunks.
const second = await browser.newContext({
  viewport: { width: 390, height: 844 },
});
const restore = await second.newPage();
restore.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e.message);
});
restore.on("dialog", (d) => d.accept());
await restore.goto(url);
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
await restore.getByLabel("Choose Abide backup file").setInputFiles({
  name: "backup.json",
  mimeType: "application/json",
  buffer: raw,
});
await restore
  .getByRole("button", { name: "Merge backup", exact: true })
  .click();
await restore
  .getByRole("heading", { name: "A little closer, every day." })
  .waitFor();
await restore
  .locator(".mobile-nav")
  .getByRole("button", { name: "Saved", exact: true })
  .click();
await restore
  .getByText("Phase one saved reflection", { exact: true })
  .waitFor();
await restore
  .getByRole("button", { name: "Study notebooks", exact: true })
  .click();
await restore
  .getByRole("heading", { name: "A study in love", exact: true })
  .waitFor();
await restore
  .locator(".mobile-nav")
  .getByRole("button", { name: "Messages", exact: true })
  .click();
await restore
  .getByLabel("Search saved messages", { exact: true })
  .fill("opening");
await restore
  .getByLabel("Show messages", { exact: true })
  .selectOption("study");
assert.equal(await restore.locator(".recording-item").count(), 1);
await restore
  .getByLabel("Search saved messages", { exact: true })
  .fill("no-such-phrase");
await restore.getByText("No saved messages match.", { exact: false }).waitFor();
await restore
  .getByRole("button", { name: "Clear message filters", exact: true })
  .click();
await restore.locator(".recording-item").getByRole("button").first().click();
assert.equal(
  await restore.getByLabel("Personal summary", { exact: true }).inputValue(),
  "My own summary, not generated",
);
assert.equal(
  await restore.getByLabel("Scripture references to verify").inputValue(),
  "John 3:16",
);
assert.equal(
  await restore
    .getByRole("button", { name: "Remove bookmark Opening", exact: true })
    .count(),
  1,
);
await restore.getByRole("button", { name: "Load audio", exact: true }).click();
await restore.locator("audio").waitFor();
await restore
  .getByRole("button", { name: "Jump to 00:00:00: Opening", exact: true })
  .click();

await restore.locator("audio").waitFor();
await restore.waitForFunction(() => {
  const a = document.querySelector("audio");
  return a.readyState >= 1 || a.error;
});
assert.equal(await restore.locator("audio").evaluate((a) => a.error), null);
assert.ok(
  (
    await restore
      .getByLabel("Formatted transcript (editable Markdown)", { exact: false })
      .inputValue()
  ).includes("Backup transcript"),
);
await restore
  .getByLabel("Formatted transcript (editable Markdown)", { exact: false })
  .fill("New local edit");
await restore.getByRole("button", { name: "Save edits", exact: true }).click();
await restore
  .locator(".mobile-nav")
  .getByRole("button", { name: "Saved", exact: true })
  .click();
await restore
  .getByRole("button", { name: "Back up & restore", exact: true })
  .click();
await restore.getByLabel("Choose Abide backup file").setInputFiles({
  name: "backup.json",
  mimeType: "application/json",
  buffer: raw,
});
await restore
  .getByRole("button", { name: "Merge backup", exact: true })
  .click();
await restore
  .getByRole("heading", { name: "A little closer, every day." })
  .waitFor();
await restore
  .locator(".mobile-nav")
  .getByRole("button", { name: "Messages", exact: true })
  .click();
assert.equal(await restore.locator(".recording-item").count(), 1);
await restore.locator(".recording-item").getByRole("button").first().click();
assert.equal(
  await restore
    .getByLabel("Formatted transcript (editable Markdown)", { exact: false })
    .inputValue(),
  "New local edit",
);
assert.ok(
  await restore.evaluate(
    () => document.documentElement.scrollWidth <= innerWidth,
  ),
);
assert.deepEqual(errors, []);
await browser.close();
console.log(
  "PASS: passage ranges/jump, English–Yoruba comparison incl. numbering gaps, linked/tagged notebooks, mock read-aloud controls, malformed backup rejection, complete audio/text backup restored offline into another profile.",
);
