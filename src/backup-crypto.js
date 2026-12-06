// Versioned, authenticated export envelope. No password or key is persisted.
export const ENCRYPTED_LIMIT = 56 * 1024 * 1024;
const PLAIN_LIMIT = 40 * 1024 * 1024;
const iterations = 600000;
const encoder = new TextEncoder();
const aad = encoder.encode("abide-encrypted-backup:1");
function encode(bytes) {
  let text = "";
  for (let i = 0; i < bytes.length; i += 8192)
    text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
}
function decode(text, max) {
  if (
    typeof text !== "string" ||
    text.length > max ||
    text.length % 4 !== 0 ||
    /[^A-Za-z0-9+/=]/.test(text) ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(text)
  )
    throw Error("Invalid encrypted backup. Nothing was restored.");
  return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
}
function checkPassword(password) {
  if (
    typeof password !== "string" ||
    password.length < 12 ||
    password.length > 1024
  )
    throw Error(
      "Use a password of 12–1024 characters. A long, unique passphrase is recommended.",
    );
  if (!globalThis.crypto?.subtle)
    throw Error(
      "Secure encryption is unavailable here. Use HTTPS or a supported local app.",
    );
}
async function key(password, salt) {
  const material = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function encryptBackup(value, password) {
  checkPassword(password);
  const bytes = encoder.encode(JSON.stringify(value));
  if (bytes.length > PLAIN_LIMIT)
    throw Error(
      "Backup exceeds the 40 MB content limit. Export large audio separately.",
    );
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad, tagLength: 128 },
    await key(password, salt),
    bytes,
  );
  return {
    app: "abide-encrypted-backup",
    schema: 1,
    kdf: "PBKDF2-SHA256",
    iterations,
    cipher: "AES-256-GCM",
    salt: encode(salt),
    iv: encode(iv),
    ciphertext: encode(new Uint8Array(encrypted)),
  };
}
export async function decryptBackup(value, password) {
  checkPassword(password);
  if (
    !value ||
    value.app !== "abide-encrypted-backup" ||
    value.schema !== 1 ||
    value.kdf !== "PBKDF2-SHA256" ||
    value.iterations !== iterations ||
    value.cipher !== "AES-256-GCM"
  )
    throw Error("Unsupported encrypted backup format. Nothing was restored.");
  const salt = decode(value.salt, 24),
    iv = decode(value.iv, 16),
    ciphertext = decode(value.ciphertext, ENCRYPTED_LIMIT);
  if (
    salt.length !== 16 ||
    iv.length !== 12 ||
    ciphertext.length < 16 ||
    ciphertext.length > PLAIN_LIMIT + 16
  )
    throw Error("Invalid encrypted backup. Nothing was restored.");
  try {
    const bytes = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv, additionalData: aad, tagLength: 128 },
      await key(password, salt),
      ciphertext,
    );
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw Error(
      "Could not unlock backup: incorrect password or damaged file. Nothing was restored.",
    );
  }
}
