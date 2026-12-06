import assert from "node:assert/strict";
import {
  validCalendar,
  occurs,
  dueEvents,
  exportCalendar,
} from "../src/calendar.js";
import { localDate } from "../src/journey.js";
import { validateBackup } from "../src/backup.js";
import { readFile } from "node:fs/promises";
const event = {
  id: "test-1",
  title: "Prayer",
  date: "2026-11-29",
  time: "08:00",
  kind: "prayer",
  repeat: "weekly",
  notes: "Line\nTwo,three;",
  reference: "John 3:16",
  remind: true,
};
assert.equal(validCalendar({ events: [event], notifications: true }), true);
for (const patch of [
  { time: "25:00" },
  { date: "2026-02-30" },
  { repeat: "monthly" },
  { id: "bad\nUID:x" },
  { title: "" },
])
  assert.equal(
    validCalendar({ events: [{ ...event, ...patch }], notifications: false }),
    false,
  );
assert.equal(occurs(event, "2026-12-06"), true);
assert.equal(occurs(event, "2026-11-22"), false);
assert.equal(occurs(event, "2026-11-30"), false);
assert.equal(dueEvents([event], new Date("2026-11-29T07:59")).length, 0);
assert.equal(dueEvents([event], new Date("2026-11-29T08:00")).length, 1);
const ics = exportCalendar([event]);
assert.match(ics, /RRULE:FREQ=WEEKLY/);
assert.match(ics, /BEGIN:VALARM/);
assert.match(ics, /Line\\nTwo\\,three\\;/);
const bible = JSON.parse(await readFile("public/asv.json", "utf8"));
const backup = {
  app: "abide",
  schema: 1,
  data: { calendar: { events: [event], notifications: false } },
  messages: [],
};
validateBackup(backup, { asv: bible });
assert.throws(() =>
  validateBackup(
    {
      ...backup,
      data: {
        calendar: { events: [{ ...event, time: "xx" }], notifications: true },
      },
    },
    { asv: bible },
  ),
);

import { chromium } from "@playwright/test";
import binary from "@sparticuz/chromium";
import { inflate } from "../node_modules/@sparticuz/chromium/build/lambdafs.js";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { waitForOffline } from "./offline-test-helper.mjs";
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
    permissions: ["notifications"],
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:4173");
  await waitForOffline(page);
  await page
    .getByRole("button", { name: "Open calendar", exact: true })
    .click();
  await page.getByRole("button", { name: "Add event", exact: true }).click();
  await page.getByLabel("Event title").fill("Evening prayer");
  await page.getByLabel("Event time").fill("00:00");
  await page.getByLabel("Category").selectOption("prayer");
  await page.getByLabel("Repeat", { exact: true }).selectOption("weekly");
  await page.getByLabel("Linked passage (ASV)").fill("John 3:16");
  await page.getByLabel("Notes and reflection").fill("Give thanks today.");
  await page.getByRole("button", { name: "Save event", exact: true }).click();
  await page.getByRole("heading", { name: "00:00 · Evening prayer" }).waitFor();
  await page.getByText("Notifications and privacy", { exact: true }).click();
  await page
    .getByRole("button", { name: "Enable notifications", exact: true })
    .click();
  await page
    .getByText("Abide reminder: Evening prayer", { exact: true })
    .waitFor();
  await page.getByRole("button", { name: "Dismiss reminder" }).click();
  // Verify a real service-worker notification was created with granted permission.
  await page.waitForFunction(async () =>
    (
      await (await navigator.serviceWorker.getRegistration()).getNotifications()
    ).some((n) => n.body === "Evening prayer"),
  );
  await context.setOffline(true);
  await page
    .getByRole("button", { name: "Send test notification", exact: true })
    .click();
  await page.waitForFunction(async () =>
    (
      await (await navigator.serviceWorker.getRegistration()).getNotifications()
    ).some((n) => n.tag === "abide-test"),
  );
  await page.getByRole("button", { name: "Dismiss reminder" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export to device calendar" }).click();
  assert.match(
    await readFile(await (await download).path(), "utf8"),
    /Evening prayer/,
  );
  await page.reload();
  await page
    .getByRole("button", { name: "Open calendar", exact: true })
    .click();
  await page.getByRole("heading", { name: "00:00 · Evening prayer" }).waitFor();
  assert.equal(await page.locator(".calendar-alert").count(), 0);
  await page.getByRole("button", { name: "John 3:16", exact: true }).click();
  await page.getByLabel("Chapter", { exact: true }).waitFor();
  await page
    .locator(".mobile-nav")
    .getByRole("button", { name: "Apps", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Open calendar", exact: true })
    .click();
  await page.getByRole("button", { name: "Edit series", exact: true }).click();
  await page.getByLabel("Event title").fill("Updated prayer");
  await page.getByRole("button", { name: "Save event", exact: true }).click();
  await page.getByRole("heading", { name: "00:00 · Updated prayer" }).waitFor();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  page.on("dialog", (d) => d.accept());
  await page
    .getByRole("button", { name: "Delete series", exact: true })
    .click();
  assert.equal(
    await page.getByRole("heading", { name: "00:00 · Updated prayer" }).count(),
    0,
  );
  assert.deepEqual(errors, []);
  await context.close();
  console.log(
    "PASS: calendar validation, recurrence, due times, ICS alarms, backup validation, mobile CRUD, passage link, persistence, online/offline service-worker notifications, duplicate suppression, offline reload.",
  );
} finally {
  await browser.close();
}
