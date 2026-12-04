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
import { validatePersonal } from "../src/personal-library.js";
const fixture = {
  app: "abide-personal-library",
  schema: 1,
  hymns: [{ title: "Private hymn", text: "Personal test lyric", page: 4 }],
  books: [
    {
      title: "Private book",
      pages: [
        { page: 1, text: "First page" },
        { page: 2, text: "Second page" },
      ],
    },
  ],
};
const raw = process.env.PERSONAL_FILE
  ? await readFile(process.env.PERSONAL_FILE)
  : Buffer.from(JSON.stringify(fixture));
const data = validatePersonal(JSON.parse(raw));
assert.throws(() => validatePersonal({ ...fixture, schema: 7 }));
assert.throws(() =>
  validatePersonal({
    ...fixture,
    books: [{ title: "Bad", pages: [{ page: 9, text: "bad" }] }],
  }),
);
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    acceptDownloads: true,
  });
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  await page.goto("http://localhost:4173");
  await page
    .getByTestId("offline-state")
    .getByText("Offline reading ready", { exact: true })
    .waitFor({ state: "attached" });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page
    .locator(".mobile-nav")
    .getByRole("button", { name: "Apps", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Personal library", exact: true })
    .click();
  await page
    .getByLabel("Import personal library file", { exact: false })
    .setInputFiles({
      name: "personal.json",
      mimeType: "application/json",
      buffer: raw,
    });
  await page
    .getByText("Personal library saved on this device.", { exact: true })
    .waitFor();
  assert.equal(
    await page.locator("#personal-collection option").count(),
    data.books.length + 1,
  );
  await page
    .getByLabel("Search personal texts", { exact: true })
    .fill(data.hymns.at(-1).title);
  await page
    .getByRole("button", { name: "Search personal library", exact: true })
    .click();
  await page
    .getByRole("button", { name: data.hymns.at(-1).title, exact: true })
    .click();
  assert.match(
    await page.locator(".personal-text").innerText(),
    new RegExp(
      data.hymns
        .at(-1)
        .text.slice(0, 10)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    ),
  );
  assert.equal(await page.getByLabel("Search personal texts",{exact:true}).count(),0);
  await page.getByRole("button",{name:"Back to personal collection",exact:false}).click();
  await page
    .getByLabel("Personal collection", { exact: true })
    .selectOption("0");
  await page.getByLabel("PDF page number").fill("2");
  await page
    .getByRole("button", { name: "Go to PDF page", exact: true })
    .click();
  assert.equal(
    (await page.locator(".personal-text").innerText()).trim(),
    data.books[0].pages[1].text.trim(),
  );
  await page.getByRole("button",{name:"Back to personal collection",exact:false}).click();
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export personal library" }).click();
  const download = await event;
  assert.deepEqual(
    JSON.parse(await readFile(await download.path(), "utf8")),
    data,
  );
  await page.reload();
  await page
    .locator(".mobile-nav")
    .getByRole("button", { name: "Apps", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Personal library", exact: true })
    .click();
  await page.getByRole("button", { name: "Export personal library" }).waitFor();
  await page.getByRole("button",{name:"Continue personal reading:",exact:false}).click();
  assert.equal((await page.locator(".personal-text").innerText()).trim(),data.books[0].pages[1].text.trim());
  await page.getByRole("button",{name:"Back to personal collection",exact:false}).click();
  await page
    .getByLabel("Import personal library file", { exact: false })
    .setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
  await page
    .getByText("Unsupported personal library file.", { exact: true })
    .waitFor();
  assert.equal(
    await page.locator("#personal-collection option").count(),
    data.books.length + 1,
  );
  await page.getByRole("button", { name: "Remove personal library" }).click();
  await page.getByText("Personal library removed.", { exact: true }).waitFor();
  assert.equal(await page.locator("#personal-collection").count(), 0);
  assert.deepEqual(errors, []);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  console.log(
    `PASS: offline import of ${data.hymns.length} hymns and ${data.books.length} books, search, page reader, export, reload, invalid-file retention and deletion.`,
  );
} finally {
  await browser.close();
}
