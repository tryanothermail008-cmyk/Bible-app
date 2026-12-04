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
  async function exportData() {
    setBusy(true);
    setMessage("");
    try {
      const backup = await makeBackup(audio);
      const file = new Blob([JSON.stringify(backup)], {
        type: "application/json",
      });
      if (file.size > FILE_LIMIT)
        throw Error(
          "Backup exceeds the 40 MB portable-file limit. Try without audio and export large message transcripts separately.",
        );
      downloadBlob(
        file,
        `abide-backup-${new Date().toISOString().slice(0, 10)}.json`,
      );
      setMessage(
        "Backup download requested. Keep it somewhere safe; it contains private data in plain text.",
      );
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function inspect(file) {
    setIncoming(null);
    setMessage("");
    if (!file) return;
    setBusy(true);
    try {
      if (file.size > FILE_LIMIT)
        throw Error("Backup exceeds the 40 MB import limit.");
      const validated = validateBackup(JSON.parse(await file.text()), library);
      setIncoming(validated);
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
        Backups are not encrypted. Anyone with the file can read your notes,
        prayers and transcripts or listen to included audio. Store it privately.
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
          onChange={(e) => inspect(e.target.files?.[0])}
        />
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
