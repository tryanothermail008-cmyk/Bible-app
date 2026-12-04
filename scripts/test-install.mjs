import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import binary from "@sparticuz/chromium";
import { inflate } from "../node_modules/@sparticuz/chromium/build/lambdafs.js";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  detectInstallGuide,
  isInAppBrowser,
  installGuides,
} from "../src/install-guides.js";
const cases = [
  [
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1",
    "ios",
  ],
  [
    "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 FxiOS/131.0 Mobile/15E148 Safari/605.1.15",
    "ios",
  ],
  [
    "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 SamsungBrowser/27.0 Chrome/125.0 Mobile Safari/537.36",
    "samsung",
  ],
  [
    "Mozilla/5.0 (Android 14; Mobile; rv:131.0) Gecko/131.0 Firefox/131.0",
    "firefoxAndroid",
  ],
  [
    "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/125.0 Mobile Safari/537.36 EdgA/125.0",
    "edgeAndroid",
  ],
  [
    "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/125.0 Mobile Safari/537.36",
    "android",
  ],
  [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15",
    "macSafari",
  ],
  ["Mozilla/5.0 Firefox/131.0", "other"],
];
for (const [ua, expected] of cases)
  assert.equal(detectInstallGuide(ua), expected);
assert.equal(
  detectInstallGuide("Mozilla/5.0 Macintosh Safari/605.1.15", "MacIntel", 5),
  "ios",
);
assert.ok(isInAppBrowser("Mozilla Instagram"));
assert.ok(!isInAppBrowser(cases[0][0]));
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
const errors = [];
for (const [ua, id] of cases) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: ua,
  });
  if (id === "ios")
    await context.addInitScript(() => {
      const original = window.matchMedia.bind(window);
      window.matchMedia = (q) => {
        const m = original(q);
        return {
          matches: m.matches,
          addListener: m.addListener.bind(m),
          removeListener: m.removeListener.bind(m),
        };
      };
    });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.TEST_URL || "http://localhost:4173");
  await page.getByLabel("Install Abide", { exact: true }).click();
  assert.equal(
    await page.getByLabel("Instructions for", { exact: true }).inputValue(),
    id,
  );
  await page
    .getByRole("heading", { name: installGuides[id].name, exact: true })
    .waitFor();
  assert.equal(
    await page
      .getByRole("button", { name: "Install with this browser" })
      .count(),
    0,
  );
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  if (id === "samsung")
    await page.screenshot({
      path: "test-results/install-samsung-mobile.png",
      fullPage: true,
    });
  await page
    .getByLabel("Instructions for", { exact: true })
    .selectOption("ios");
  await page
    .getByRole("heading", { name: "iPhone & iPad", exact: true })
    .waitFor();
  await page
    .getByRole("button", { name: "Copy app link", exact: true })
    .focus();
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(() =>
      document.activeElement?.getAttribute("aria-label"),
    ),
    "Close install instructions",
  );
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("dialog").count(), 0);
  if (id === "android") {
    await page.evaluate(() => {
      window.installCalls = 0;
      const e = new Event("beforeinstallprompt", { cancelable: true });
      e.prompt = async () => {
        window.installCalls++;
      };
      e.userChoice = Promise.resolve({ outcome: "accepted" });
      window.dispatchEvent(e);
    });
    await page.getByLabel("Install Abide", { exact: true }).click();
    await page
      .getByRole("button", { name: "Install with this browser", exact: true })
      .click();
    assert.equal(await page.evaluate(() => window.installCalls), 1);
    await page
      .getByText("Installation requested. Your browser will complete it.", {
        exact: true,
      })
      .waitFor();
    await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
    await page
      .getByText("Abide is already running as an installed app.", {
        exact: true,
      })
      .waitFor();
  }
  await context.close();
}
assert.deepEqual(errors, []);
await browser.close();
console.log(
  "PASS: install help for 8 UA profiles, desktop-mode iPad, legacy media-query API, menu fallback, explicit prompt invocation, installed event, keyboard focus, mobile overflow. UA simulation in Chromium does not certify actual installation on other browser engines.",
);
