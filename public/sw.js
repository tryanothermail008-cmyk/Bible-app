const CACHE = "abide-v5";
const INDEX = "/__abide_offline_index__";
const BASE = [
  "/asv.json",
  "/bsb.json",
  "/darby.json",
  "/ylt.json",
  "/licenses/additional-translations.txt",
  "/kjv.json",
  "/oycb.json",
  "/licenses/oycb.txt",
  "/icon.svg",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
  "/manifest.json",
];
async function prepare() {
  const cache = await caches.open(CACHE);
  let shell = await cache.match("/");
  if (!shell) {
    shell = await fetch("/", { cache: "reload" });
    if (!shell.ok) throw Error("App download failed.");
  }
  const html = await shell.clone().text();
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g)].map(
    (m) => m[1],
  );
  if (!assets.some((path) => path.endsWith(".js")))
    throw Error("Offline preparation requires a production build.");
  const resources = ["/", ...new Set([...BASE, ...assets])];
  const missing = [];
  for (const path of resources.filter((path) => path !== "/"))
    if (!(await cache.match(path))) missing.push(path);
  // Cache.addAll is atomic for this batch. An interrupted download cannot be marked ready.
  if (missing.length) await cache.addAll(missing);
  await cache.put("/", shell);
  await cache.put(
    INDEX,
    new Response(JSON.stringify({ resources }), {
      headers: { "Content-Type": "application/json" },
    }),
  );
  return check();
}
async function check() {
  const cache = await caches.open(CACHE);
  const index = await cache.match(INDEX);
  if (!index)
    return {
      ready: false,
      version: CACHE,
      missing: ["offline download incomplete"],
    };
  const { resources } = await index.json();
  const missing = [];
  for (const path of resources)
    if (!(await cache.match(path))) missing.push(path);
  return {
    ready: missing.length === 0,
    version: CACHE,
    missing,
    files: resources.length,
  };
}
self.addEventListener("install", (event) => event.waitUntil(prepare()));
// Never force a new worker into an active recording. Updates activate after old tabs close.
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      const status = await check();
      if (!status.ready) throw Error("Offline bundle incomplete");
      await Promise.all(
        (await caches.keys())
          .filter((k) => k.startsWith("abide-") && k !== CACHE)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("message", (event) => {
  if (!["OFFLINE_STATUS", "PREPARE_OFFLINE"].includes(event.data?.type)) return;
  event.waitUntil(
    (async () => {
      try {
        const result =
          event.data.type === "PREPARE_OFFLINE"
            ? await prepare()
            : await check();
        event.ports[0]?.postMessage(result);
      } catch {
        event.ports[0]?.postMessage({
          ready: false,
          error:
            "Offline download could not complete. Reconnect, check device storage, and try again.",
        });
      }
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin)
    return;
  const navigation = event.request.mode === "navigate";
  const localAsset =
    BASE.includes(url.pathname) || url.pathname.startsWith("/assets/");
  if (!navigation && !localAsset) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const key = navigation ? "/" : url.pathname;
      const cached = await cache.match(key);
      // Offline-first: core features never wait for an unreachable/slow network.
      if (cached) return cached;
      try {
        const response = await fetch(navigation ? "/" : event.request);
        if (response.ok) await cache.put(key, response.clone());
        return response;
      } catch {
        return new Response(
          navigation
            ? "Abide is not fully downloaded on this device. Connect once and keep Abide open to download it."
            : "Offline resource unavailable. Reconnect to repair the offline download.",
          {
            status: 503,
            headers: { "Content-Type": "text/plain;charset=utf-8" },
          },
        );
      }
    })(),
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type:"window", includeUncontrolled:true});
    const existing = windows.find(client => new URL(client.url).origin === self.location.origin);
    if(existing) { await existing.focus(); existing.postMessage({type:"OPEN_CALENDAR"}); }
    else await self.clients.openWindow("/?view=calendar");
  })());
});
