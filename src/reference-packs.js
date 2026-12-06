import catalog from "./reference-catalog.json" with { type: "json" };
export { catalog };
const cacheName = "reference-packs-v1";
const pathFor = (p) => `/reference-packs/${p.id}.pack?revision=${p.sha256}`;
export async function installedPacks() {
  const cache = await caches.open(cacheName);
  return (
    await Promise.all(
      catalog.map(async (p) => ((await cache.match(pathFor(p))) ? p.id : null)),
    )
  ).filter(Boolean);
}
export async function removePack(pack) {
  const cache = await caches.open(cacheName);
  await cache.delete(pathFor(pack));
}
export async function readPack(pack, download = false) {
  if (!globalThis.DecompressionStream)
    throw Error(
      "This browser cannot open compressed reference packs. Update your browser.",
    );
  const cache = await caches.open(cacheName);
  let response = await cache.match(pathFor(pack));
  if (!response) {
    if (!download) throw Error("Download this resource first while online.");
    response = await fetch(pathFor(pack));
    if (!response.ok)
      throw Error("Reference download failed. Try again online.");
  }
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength !== pack.bytes)
    throw Error("Incomplete resource download. Nothing was installed.");
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
  if (digest !== pack.sha256)
    throw Error("Resource integrity check failed. Nothing was installed.");
  const data = await new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
  ).json();
  if (
    data.id !== pack.id ||
    !Array.isArray(data.entries) ||
    data.entries.length !== pack.count ||
    data.entries.some(
      (e) => typeof e.title !== "string" || typeof e.text !== "string",
    )
  )
    throw Error("Invalid reference data.");
  if (download)
    await cache.put(
      pathFor(pack),
      new Response(bytes, { headers: { "Content-Type": "application/gzip" } }),
    );
  return data;
}
