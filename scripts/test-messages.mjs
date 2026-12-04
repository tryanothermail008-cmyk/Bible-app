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
// Stub the external speech service, not the real MediaRecorder or IndexedDB.
await context.addInitScript(() => {
  window.SpeechRecognition = class {
    start() {
      this.timer = setTimeout(() => {
        const result = [
          { transcript: "Test fixture: Grace invites us to begin again." },
        ];
        result.isFinal = true;
        this.onresult?.({ resultIndex: 0, results: [result] });
      }, 150);
    }
    stop() {
      clearTimeout(this.timer);
      this.onend?.();
    }
  };
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const base = process.env.TEST_URL || "http://localhost:4173";
await page.goto(base);
await page
  .getByRole("heading", { name: "A little closer, every day." })
  .waitFor();
await page.getByRole("button", { name: "Install Abide", exact: true }).click();
await page.getByLabel("Instructions for", { exact: true }).selectOption("ios");
await page
  .getByRole("heading", { name: "iPhone & iPad", exact: true })
  .waitFor();
await page.getByLabel("Close install instructions").click();
const manifest = await (await page.request.get(base + "/manifest.json")).json();
assert.equal(manifest.display, "standalone");
assert.ok(manifest.icons.some((i) => i.sizes === "512x512"));
for (const icon of manifest.icons)
  assert.ok((await page.request.get(base + icon.src)).ok());
await page
  .locator("nav")
  .getByRole("button", { name: "Messages", exact: true })
  .click();
await page.getByLabel("Message title", { exact: true }).fill("Sunday grace");
await page.getByLabel("Speaker (optional)").fill("Test speaker");
assert.equal(
  await page
    .getByRole("button", { name: "Start recording", exact: true })
    .isDisabled(),
  true,
);
await page.getByLabel("I have permission", { exact: false }).check();
await page.getByLabel("Enable live transcription").check();
await page
  .getByRole("button", { name: "Start recording", exact: true })
  .click();
await page.getByRole("button", { name: "Pause", exact: true }).waitFor();
await page
  .locator(".live-transcript")
  .getByText("Test fixture: Grace invites us to begin again.")
  .waitFor();
await page.waitForTimeout(11000); // Cross a real timeslice so recovery has a committed chunk.
await page.getByRole("button", { name: "Pause", exact: true }).click();
const paused = await page.locator(".recording-clock").textContent();
await page.waitForTimeout(1100);
assert.equal(await page.locator(".recording-clock").textContent(), paused);
await page.getByRole("button", { name: "Resume", exact: true }).click();
await page
  .locator("nav")
  .getByRole("button", { name: "Bible", exact: true })
  .click();
await page
  .getByRole("button", { name: "Return to active recording", exact: true })
  .click();
await page.getByRole("button", { name: "Stop & save", exact: true }).click();
await page.getByRole("button", { name: "Save edits", exact: true }).waitFor();
const original = await page
  .getByLabel("Formatted transcript (editable Markdown)", { exact: false })
  .inputValue();
assert.ok(original.includes("## Transcript"));
assert.ok(original.includes("Grace invites"));
assert.ok(original.includes("Speaker: Test speaker"));
await page
  .getByLabel("Formatted transcript (editable Markdown)", { exact: false })
  .fill(original + "\n## My reflections\nA new beginning.");
await page.getByRole("button", { name: "Save edits", exact: true }).click();
await page.getByRole("button", { name: "Load audio", exact: true }).click();
await page.locator("audio").waitFor();
assert.ok(
  (await page.locator("audio").getAttribute("src")).startsWith("blob:"),
);
const downloadPromise = page.waitForEvent("download");
await page.getByRole("button", { name: "Markdown", exact: true }).click();
const download = await downloadPromise;
assert.ok(download.suggestedFilename().endsWith(".md"));
await page.screenshot({
  path: "test-results/messages-desktop.png",
  fullPage: true,
});
await page.reload();
await page
  .locator("nav")
  .getByRole("button", { name: "Messages", exact: true })
  .click();
await page.locator(".recording-item").getByRole("button").first().click();
assert.ok(
  (
    await page
      .getByLabel("Formatted transcript (editable Markdown)", { exact: false })
      .inputValue()
  ).includes("A new beginning."),
);
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({
  path: "test-results/messages-mobile.png",
  fullPage: true,
});
assert.ok(
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
);
await page.evaluate(async () => {
  await navigator.serviceWorker.ready;
});
await page.waitForFunction(() => !!navigator.serviceWorker.controller);
await context.setOffline(true);
await page.reload();
await page
  .locator(".mobile-nav")
  .getByRole("button", { name: "Messages", exact: true })
  .click();
await page.locator(".recording-item").getByRole("button").first().click();
await page.getByRole("button", { name: "Load audio", exact: true }).click();
await page.locator("audio").waitFor();
await context.setOffline(false);
page.on("dialog", (dialog) => dialog.accept());
await page
  .getByRole("button", { name: "Delete Sunday grace", exact: true })
  .click();
await page.waitForFunction(
  () => document.querySelectorAll(".recording-item").length === 0,
);
// An abrupt page reload should preserve already committed audio chunks.
await page
  .getByLabel("Message title", { exact: true })
  .fill("Recovery fixture");
await page.getByLabel("I have permission", { exact: false }).check();
await page
  .getByRole("button", { name: "Start recording", exact: true })
  .click();
await page.getByRole("button", { name: "Pause", exact: true }).waitFor();
await page.waitForTimeout(11000);
await page.reload();
await page
  .locator(".mobile-nav")
  .getByRole("button", { name: "Messages", exact: true })
  .click();
await page.locator(".recording-item").getByRole("button").first().click();
await page.getByRole("button", { name: "Load audio", exact: true }).click();
await page.locator("audio").waitFor();
assert.ok(
  (await page.locator("audio").getAttribute("src")).startsWith("blob:"),
);
// A quota failure must stop the recorder, not silently pretend that audio was saved.
await page.evaluate(() => {
  const original = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (...args) {
    if (this.name === "chunks")
      throw new DOMException("Test quota exhausted", "QuotaExceededError");
    return original.apply(this, args);
  };
});
await page.getByLabel("Message title", { exact: true }).fill("Quota fixture");
await page.getByLabel("I have permission", { exact: false }).check();
await page
  .getByRole("button", { name: "Start recording", exact: true })
  .click();
await page.getByRole("button", { name: "Pause", exact: true }).waitFor();
await page.waitForTimeout(300);
await page.getByRole("button", { name: "Stop & save", exact: true }).click();
await page.getByText("Storage write failed.", { exact: false }).waitFor();
await page
  .getByRole("button", { name: "Start recording", exact: true })
  .waitFor();
assert.deepEqual(errors, []);
// Explicit microphone denial must produce an actionable error, never a fake saved recording.
await page.evaluate(() => {
  navigator.mediaDevices.getUserMedia = async () => {
    throw new DOMException("Denied", "NotAllowedError");
  };
});
await page.getByLabel("I have permission", { exact: false }).check();
await page
  .getByRole("button", { name: "Start recording", exact: true })
  .click();
await page
  .getByText("Microphone permission was denied.", { exact: false })
  .waitFor();
console.log(
  "PASS: install instructions/manifest/icons; actual synthetic-device audio recording, chunk persistence, pause/resume, tab navigation, transcript formatting/edit/export, reload/offline recovery, deletion, mobile overflow, permission denial. Speech provider is mocked; accuracy is NOT tested.",
);
await browser.close();
