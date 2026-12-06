export const PERSONAL_LIMIT = 25 * 1024 * 1024;
const text = (v, max) => typeof v === "string" && v.length <= max;
export function validatePersonal(data) {
  if (
    !data ||
    data.app !== "abide-personal-library" ||
    data.schema !== 1 ||
    !Array.isArray(data.hymns) ||
    data.hymns.length > 1000 ||
    !Array.isArray(data.books) ||
    data.books.length > 10
  )
    throw Error("Unsupported personal library file.");
  const hymns = data.hymns.map((h) => {
    if (
      !h ||
      !text(h.title, 300) ||
      !text(h.text, 100000) ||
      !Number.isInteger(h.page) ||
      h.page < 1
    )
      throw Error("Invalid hymn entry.");
    return { title: h.title, text: h.text, page: h.page };
  });
  const books = data.books.map((b) => {
    if (
      !b ||
      !text(b.title, 300) ||
      !Array.isArray(b.pages) ||
      b.pages.length > 10000
    )
      throw Error("Invalid book.");
    const pages = b.pages.map((p, i) => {
      if (!p || p.page !== i + 1 || !text(p.text, 100000))
        throw Error("Invalid or out-of-order PDF pages.");
      return { page: p.page, text: p.text };
    });
    return { title: b.title, pages };
  });
  const clean = { app: data.app, schema: 1, hymns, books };
  if (JSON.stringify(clean).length > PERSONAL_LIMIT)
    throw Error("Personal library is too large.");
  return clean;
}
async function database() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open("abide-personal-library", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("library");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
export async function personalStore(mode, value) {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(
          "library",
          mode === "get" ? "readonly" : "readwrite",
        ),
        store = tx.objectStore("library");
      let result;
      const r =
        mode === "get"
          ? store.get("current")
          : mode === "delete"
            ? store.delete("current")
            : store.put(value, "current");
      r.onsuccess = () => {
        result = r.result;
      };
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || Error("Storage interrupted."));
    });
  } finally {
    db.close();
  }
}
export const personalFold = (s) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
