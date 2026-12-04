import assert from "node:assert/strict";
import { encryptBackup, decryptBackup } from "../src/backup-crypto.js";
const password = "a long private test passphrase";
const original = {
  app: "abide",
  schema: 1,
  data: { notebooks: [{ text: "Ìfẹ́ and private notes" }] },
  messages: [],
};
const envelope = await encryptBackup(original, password);
assert.ok(!JSON.stringify(envelope).includes("private notes"));
assert.deepEqual(await decryptBackup(envelope, password), original);
const another = await encryptBackup(original, password);
assert.notEqual(envelope.iv, another.iv);
assert.notEqual(envelope.salt, another.salt);
await assert.rejects(
  decryptBackup(envelope, "wrong password value"),
  /incorrect password or damaged/,
);
await assert.rejects(encryptBackup(original, "short"), /12–1024/);
await assert.rejects(
  decryptBackup({ ...envelope, iterations: 1 }, password),
  /Unsupported/,
);
await assert.rejects(
  decryptBackup({ ...envelope, iv: "AAAA" }, password),
  /Invalid/,
);
const broken = {
  ...envelope,
  ciphertext:
    (envelope.ciphertext[0] === "A" ? "B" : "A") + envelope.ciphertext.slice(1),
};
await assert.rejects(
  decryptBackup(broken, password),
  /incorrect password or damaged/,
);
await assert.rejects(
  decryptBackup({ ...envelope, ciphertext: "!not-base64!" }, password),
  /Invalid/,
);
console.log(
  "PASS: authenticated encrypted backup roundtrip, Unicode, random salt/IV, wrong password, tampering, malformed envelope and KDF bounds.",
);
