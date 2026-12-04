const DB_NAME = "abide-messages";
let connection;
function db() {
  if (!connection)
    connection = new Promise((resolve, reject) => {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        d.createObjectStore("messages", { keyPath: "id" });
        const chunks = d.createObjectStore("chunks", {
          keyPath: ["messageId", "index"],
        });
        chunks.createIndex("messageId", "messageId");
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => {
        connection = null;
        reject(r.error);
      };
    });
  return connection;
}
async function transaction(stores, mode, action) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(stores, mode);
    let result;
    try {
      result = action(tx);
    } catch (e) {
      tx.abort();
      reject(e);
      return;
    }
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () =>
      reject(tx.error || new Error("Storage transaction interrupted"));
  });
}
export async function listMessages() {
  const d = await db();
  return new Promise((resolve, reject) => {
    const r = d.transaction("messages").objectStore("messages").getAll();
    r.onsuccess = () => resolve(r.result.sort((a, b) => b.created - a.created));
    r.onerror = () => reject(r.error);
  });
}
export function saveMessage(message) {
  return transaction(["messages"], "readwrite", (tx) => {
    tx.objectStore("messages").put(message);
  });
}
export function saveChunk(message, blob, index) {
  return transaction(["messages", "chunks"], "readwrite", (tx) => {
    tx.objectStore("messages").put(message);
    tx.objectStore("chunks").put({ messageId: message.id, index, blob });
  });
}
export async function readChunk(messageId, index) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const r = d
      .transaction("chunks")
      .objectStore("chunks")
      .get([messageId, index]);
    r.onsuccess = () => resolve(r.result?.blob);
    r.onerror = () => reject(r.error);
  });
}
export function deleteMessage(id) {
  return transaction(["messages", "chunks"], "readwrite", (tx) => {
    tx.objectStore("messages").delete(id);
    const chunks = tx.objectStore("chunks");
    const r = chunks.index("messageId").openCursor(IDBKeyRange.only(id));
    r.onsuccess = () => {
      const cursor = r.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };
  });
}
// A restore adds only non-conflicting records in one IndexedDB transaction.
export function restoreMessageRecords(records) {
  return transaction(["messages", "chunks"], "readwrite", (tx) => {
    for (const record of records) {
      tx.objectStore("messages").add(record.metadata);
      record.chunks.forEach((blob, index) =>
        tx
          .objectStore("chunks")
          .add({ messageId: record.metadata.id, index, blob }),
      );
    }
  });
}
export function clock(seconds) {
  const n = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(n / 3600)
    .toString()
    .padStart(2, "0")}:${Math.floor((n / 60) % 60)
    .toString()
    .padStart(2, "0")}:${(n % 60).toString().padStart(2, "0")}`;
}
export function formatTranscript(message) {
  const paragraphs = (message.segments || [])
    .map((s) => `[${clock(s.at)}] ${s.text.trim()}`)
    .join("\n\n");
  return `# ${message.title || "Untitled message"}\n\nDate: ${new Date(message.created).toLocaleString()}\nSpeaker: ${message.speaker || "Not specified"}\nDuration: ${clock(message.duration)}\n\n## Transcript\n\n${paragraphs || "No transcript captured. Add your transcript here."}\n\n---\nDraft transcription: review against the audio. Timestamps approximate recognition time; wording has not been fact-checked.\n`;
}
export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
