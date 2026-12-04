import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import binary from "@sparticuz/chromium";
import { inflate } from "../node_modules/@sparticuz/chromium/build/lambdafs.js";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
  viewport: { width: 390, height: 844 },
  acceptDownloads: true,
});
await context.addInitScript(() => {
  window.SpeechRecognition = class {
    constructor() {
      throw Error("Offline test must not start the external speech service");
    }
  };
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(process.env.TEST_URL || "http://localhost:4173");
await page
  .getByTestId("offline-state")
  .getByText("Offline reading ready", { exact: true })
  .waitFor({ timeout: 30000, state: "attached" });
await page.waitForFunction(() => !!navigator.serviceWorker.controller);
await context.setOffline(true);
await page.reload();
await page
  .getByRole("heading", { name: "A little closer, every day." })
  .waitFor();
await page.getByText("You’re offline", { exact: true }).waitFor({state:"attached"});
const nav = (name) =>
  page.locator(".mobile-nav").getByRole("button", { name, exact: true });
await nav("Bible").click();
await page.locator(".verse").first().click();
await page.getByLabel("Your reflection").fill("Saved with no internet");
await page.getByRole("button", { name: "Save", exact: true }).click();
await page.getByLabel("Choose translation", { exact: true }).click();
await page.getByRole("button", { name: "Read OYCB", exact: true }).click();
assert.ok((await page.locator(".verse").first().textContent()).includes("Ọ̀rọ̀"));
await page.getByLabel("Search Bible", { exact: true }).click();
await page.getByLabel("Search Scripture").fill("Olorun");
await page.locator(".search-results button").first().waitFor();
await page.getByRole("button", { name: "Close", exact: true }).click();
await nav("Plans").click();
await page
  .getByRole("button", { name: "Start plan", exact: true })
  .first()
  .click();
await page
  .getByRole("button", { name: "Mark day 1 complete", exact: true })
  .click();
await page.getByText("1 of 7 readings completed", { exact: true }).waitFor();
await nav("Prayer").click();
await page.getByLabel("What’s on your heart today?").fill("An offline prayer");
await page.getByRole("button", { name: "Add prayer", exact: true }).click();
await nav("Messages").click();
await page.getByLabel("Message title", { exact: true }).fill("Offline audio");
await page.getByLabel("I have permission", { exact: false }).check();
assert.ok(await page.getByLabel("Enable live transcription").isDisabled());
await page
  .getByRole("button", { name: "Start recording", exact: true })
  .click();
await page.getByRole("button", { name: "Pause", exact: true }).waitFor();
await page.waitForTimeout(11000);
await page.getByRole("button", { name: "Stop & save", exact: true }).click();
await page.getByRole("button", { name: "Save edits", exact: true }).waitFor();
await page
  .getByLabel("Formatted transcript (editable Markdown)", { exact: false })
  .fill("# Offline audio\n\n## Notes\nMy manually written transcript.");
await page.getByRole("button", { name: "Save edits", exact: true }).click();
await page.getByRole("button", { name: "Load audio", exact: true }).click();
await page.locator("audio").waitFor();
await page.waitForFunction(() => {
  const audio = document.querySelector("audio");
  return audio && (audio.readyState >= 1 || audio.error);
});
assert.equal(
  await page.locator("audio").evaluate((a) => a.error?.message || null),
  null,
);
const downloaded = page.waitForEvent("download");
await page.getByRole("button", { name: "Markdown", exact: true }).click();
assert.ok((await downloaded).suggestedFilename().endsWith(".md"));
await page.reload();
await nav("Saved").click();
await page.getByText("Saved with no internet", { exact: true }).waitFor();
await nav("Prayer").click();
await page.getByText("An offline prayer", { exact: true }).waitFor();
await nav("Messages").click();
await page.locator(".recording-item").getByRole("button").first().click();
assert.ok(
  (
    await page
      .getByLabel("Formatted transcript (editable Markdown)", { exact: false })
      .inputValue()
  ).includes("manually written"),
);
// Deliberately evict one edition: readiness must turn false and offline repair must not pretend success.
await page.evaluate(async () => {
  const keys = await caches.keys();
  const cache = await caches.open(keys.find((k) => k.startsWith("abide-v5-")));
  await cache.delete("/kjv.json");
  document.dispatchEvent(new Event("visibilitychange"));
});
await page
  .getByTestId("offline-state")
  .getByText("Offline download incomplete", { exact: true })
  .waitFor();
await page
  .getByRole("button", { name: "Offline readiness", exact: true })
  .click();
await page
  .getByRole("button", { name: "Prepare / repair offline files", exact: true })
  .click();
await page
  .getByText("Offline download could not complete.", { exact: false })
  .waitFor();
assert.equal(
  await page.getByTestId("offline-state").textContent(),
  "Offline download incomplete",
);
await context.setOffline(false);
await page
  .getByRole("button", { name: "Prepare / repair offline files", exact: true })
  .click();
await page
  .getByTestId("offline-state")
  .getByText("Offline reading ready", { exact: true })
  .waitFor({ state: "attached" });
assert.ok(
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
);
assert.deepEqual(errors, []);
await browser.close();
console.log(
  "PASS: offline restart, Yoruba/search, annotations, plan progress, prayer, real synthetic-mic recording, playable audio, manual transcript/export, persistence, speech disabled offline, cache eviction detection, failed offline repair and successful online repair.",
);
