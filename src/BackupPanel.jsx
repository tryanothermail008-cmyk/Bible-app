import { encryptBackup, decryptBackup, ENCRYPTED_LIMIT } from "./backup-crypto";
import React, { useState } from "react";
import {
  makeBackup,
  validateBackup,
  restoreBackup,
  FILE_LIMIT,
} from "./backup";
import { downloadBlob } from "./message-store";
export default function BackupPanel({ library, recordingActive }) {
  const [audio, setAudio] = useState(true),
    [preferences, setPreferences] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [incoming, setIncoming] = useState(null);
  const [encrypted, setEncrypted] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [unlockPassword, setUnlockPassword] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  async function exportData() {
    setBusy(true);
    setMessage("");
    try {
      if (encrypted && password !== confirmation)
        throw Error("Passwords do not match.");
      const backup = await makeBackup(audio);
      const payload = encrypted
        ? await encryptBackup(backup, password)
        : backup;
      const file = new Blob([JSON.stringify(payload)], {
        type: "application/json",
      });
      if (file.size > (encrypted ? ENCRYPTED_LIMIT : FILE_LIMIT))
        throw Error(
          "Backup exceeds the 40 MB portable-file limit. Try without audio and export large message transcripts separately.",
        );
      downloadBlob(
        file,
        `abide-backup-${new Date().toISOString().slice(0, 10)}.json`,
      );
      setMessage(
        encrypted
          ? "Encrypted backup download requested. Keep the password separately: there is no password recovery. Verify the file with Restore before relying on it."
          : "Backup download requested. Keep it somewhere safe; it contains private data in plain text.",
      );
    } catch (e) {
      setMessage(e.message);
    } finally {
      setPassword("");
      setConfirmation("");
      setBusy(false);
    }
  }
  async function inspect(file) {
    setIncoming(null);
    setMessage("");
    if (!file) return;
    setBusy(true);
    try {
      if (file.size > ENCRYPTED_LIMIT)
        throw Error("Backup exceeds the import limit.");
      let payload = JSON.parse(await file.text());
      if (payload?.app === "abide-encrypted-backup") {
        if (!unlockPassword) {
          setMessage(
            "This backup is encrypted. Enter its password, then choose Inspect / unlock selected backup.",
          );
          return;
        }
        payload = await decryptBackup(payload, unlockPassword);
      } else if (file.size > FILE_LIMIT)
        throw Error("Plain backup exceeds the 40 MB import limit.");
      const validated = validateBackup(payload, library);
      setIncoming(validated);
      setUnlockPassword("");
    } catch (e) {
      setMessage(
        e instanceof SyntaxError
          ? "Invalid JSON backup. Nothing was restored."
          : e.message,
      );
    } finally {
      setBusy(false);
    }
  }
  async function restore() {
    if (
      recordingActive ||
      !incoming ||
      !confirm(
        "Merge this backup? Existing items with matching IDs/verse keys are kept. Close other Abide tabs before continuing.",
      )
    )
      return;
    setBusy(true);
    try {
      await restoreBackup(incoming, preferences);
      window.location.reload();
    } catch (e) {
      setMessage(e.message);
      setBusy(false);
    }
  }
  return (
    <section className="backup-panel">
      <div className="eyebrow">KEEP YOUR JOURNEY SAFE</div>
      <h2>Back up & restore</h2>
      <p>
        Export saved verses, notes, prayers, plan progress, notebooks, reading
        preferences, hymn favourites/recent history/worship set and message
        transcripts. Optionally include recorded audio.
      </p>
      <p className="message-alert">
        Plain backups can be read by anyone with the file. Optional password
        encryption protects the exported file only—not data stored in this app.
        There is no password recovery. Personal-library documents still require
        their separate export.
      </p>
      {recordingActive && (
        <p role="alert">
          Stop and save the active recording before exporting or restoring.
        </p>
      )}
      <fieldset disabled={busy || recordingActive}>
        <legend>Export</legend>
        <label className="check-label">
          <input
            type="checkbox"
            checked={encrypted}
            onChange={(e) => {
              setEncrypted(e.target.checked);
              setPassword("");
              setConfirmation("");
            }}
          />{" "}
          Encrypt backup with a password
        </label>
        {encrypted && (
          <>
            <label htmlFor="backup-password">
              Backup password (at least 12 characters)
            </label>
            <input
              id="backup-password"
              type="password"
              autoComplete="new-password"
              maxLength={1024}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <label htmlFor="backup-confirm">Confirm backup password</label>
            <input
              id="backup-confirm"
              type="password"
              autoComplete="new-password"
              maxLength={1024}
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
            />
            <p>
              Use a long, unique passphrase. Keep it separately from the file.
              Losing it means losing access to this backup.
            </p>
          </>
        )}
        <label className="check-label">
          <input
            type="checkbox"
            checked={audio}
            onChange={(e) => setAudio(e.target.checked)}
          />{" "}
          Include audio (up to 20 MB total)
        </label>
        <p className="small-print">
          For larger recordings, download audio separately from Messages and
          uncheck this option. Without audio, the backup restores transcripts
          only—not playable recordings. Unsubmitted message edits and notebook
          drafts are not included.
        </p>
        <button className="primary" onClick={exportData}>
          {busy ? "Working…" : "Download backup"}
        </button>
      </fieldset>
      <fieldset disabled={busy || recordingActive}>
        <legend>Restore a backup</legend>
        <label htmlFor="backup-file">Choose Abide backup file</label>
        <input
          id="backup-file"
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            setSelectedFile(file || null);
            setIncoming(null);
            setMessage("");
            setUnlockPassword("");
            if (file) inspect(file);
          }}
        />
        <label htmlFor="backup-unlock">Password for encrypted backup</label>
        <input
          id="backup-unlock"
          type="password"
          autoComplete="off"
          maxLength={1024}
          value={unlockPassword}
          onChange={(e) => {
            setUnlockPassword(e.target.value);
            setIncoming(null);
          }}
        />
        <button
          className="outline"
          disabled={!selectedFile}
          onClick={() => inspect(selectedFile)}
        >
          Inspect / unlock selected backup
        </button>
        {incoming && (
          <div className="backup-summary">
            <h3>Review before restoring</h3>
            <ul>
              <li>
                {Object.keys(incoming.data.saved || {}).length} saved verses
              </li>
              <li>{(incoming.data.prayers || []).length} prayers</li>
              <li>{(incoming.data.notebooks || []).length} study notes</li>
              <li>
                {incoming.messages.length} message transcripts;{" "}
                {(incoming.bytes / 1048576).toFixed(1)} MB audio
              </li>
            </ul>
            <p className="small-print">
              An existing twice-through journey is kept in full; otherwise the
              backup journey is imported. Merge keeps existing items with
              matching IDs or verse keys. Plan progress keeps the furthest
              completed day. Existing recordings are never overwritten. The app
              reloads after success.
            </p>
            <label className="check-label">
              <input
                type="checkbox"
                checked={preferences}
                onChange={(e) => setPreferences(e.target.checked)}
              />{" "}
              Also restore reading preferences and last position
            </label>
            <button className="primary" onClick={restore}>
              Merge backup
            </button>
          </div>
        )}
      </fieldset>
      {message && (
        <p role="status" className="message-alert">
          {message}
        </p>
      )}
    </section>
  );
}
