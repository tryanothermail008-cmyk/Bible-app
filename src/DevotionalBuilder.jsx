import { availableTranslationIds } from "./translations.js";
import React, { useState } from "react";
import { hymns } from "./hymns";
import { composeDevotional } from "./devotional";
import { downloadBlob } from "./message-store";
export default function DevotionalBuilder({ library }) {
  const [title, setTitle] = useState(""),
    [reference, setReference] = useState("Psalm 23"),
    [edition, setEdition] = useState("asv"),
    [hymnId, setHymnId] = useState(""),
    [reflection, setReflection] = useState(""),
    [prayer, setPrayer] = useState(""),
    [preview, setPreview] = useState(null),
    [notice, setNotice] = useState(""),
    [saved, setSaved] = useState(false);
  function create(e) {
    e.preventDefault();
    try {
      setPreview(
        composeDevotional(
          {
            title,
            reference,
            edition,
            reflection,
            prayer,
            hymn: hymns.find((h) => h.id === hymnId),
          },
          library,
        ),
      );
      setNotice("");
      setSaved(false);
    } catch (error) {
      setNotice(error.message);
    }
  }
  function save() {
    try {
      const notes = JSON.parse(localStorage.getItem("abide-notebooks") || "[]");
      if (!Array.isArray(notes) || notes.length >= 10000)
        throw Error(
          "Notebook storage is invalid or full. Export a backup before continuing.",
        );
      localStorage.setItem(
        "abide-notebooks",
        JSON.stringify([...notes, { ...preview, id: crypto.randomUUID() }]),
      );
      setSaved(true);
      setNotice(
        "Saved in Notebooks → Devotional sessions. Included in normal/encrypted backups and local search.",
      );
    } catch (error) {
      setNotice(`Could not save session: ${error.message}`);
    }
  }
  return (
    <section className="devotional-builder">
      <h2>Build a personal devotional</h2>
      <p>
        Choose a passage and optional hymn, then write your own reflection and
        prayer. No generated spiritual advice or cloud services. Saving does not
        mark chapters read.
      </p>
      {preview ? (
        <>
          <button className="outline" onClick={() => setPreview(null)}>
            Back to edit session
          </button>
          <article className="search-full-text">{preview.body}</article>
          <div className="document-tools">
            <button className="primary" disabled={saved} onClick={save}>
              {saved ? "Session saved" : "Save session to notebooks"}
            </button>
            <button
              className="outline"
              onClick={() =>
                downloadBlob(
                  new Blob([preview.body], {
                    type: "text/markdown;charset=utf-8",
                  }),
                  "abide-devotional.md",
                )
              }
            >
              Download devotional text
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={create}>
          <label htmlFor="dev-title">Session title</label>
          <input
            id="dev-title"
            required
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <label htmlFor="dev-edition">Devotional Bible edition</label>
          <select
            id="dev-edition"
            value={edition}
            onChange={(e) => setEdition(e.target.value)}
          >
            {availableTranslationIds.map((id) => (
              <option key={id} value={id}>
                {id.toUpperCase()}
              </option>
            ))}
          </select>
          <label htmlFor="dev-reference">Devotional passage</label>
          <input
            id="dev-reference"
            required
            maxLength={200}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
          <label htmlFor="dev-hymn">Optional hymn</label>
          <select
            id="dev-hymn"
            value={hymnId}
            onChange={(e) => setHymnId(e.target.value)}
          >
            <option value="">No hymn</option>
            {hymns.map((h) => (
              <option key={h.id} value={h.id}>
                {h.title}
              </option>
            ))}
          </select>
          <label htmlFor="dev-reflection">My devotional reflection</label>
          <textarea
            id="dev-reflection"
            maxLength={8000}
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
          />
          <label htmlFor="dev-prayer">My devotional prayer</label>
          <textarea
            id="dev-prayer"
            maxLength={8000}
            value={prayer}
            onChange={(e) => setPrayer(e.target.value)}
          />
          <p className="small-print">
            Draft stays in this screen’s memory only. Preview and save before
            leaving. Saved sessions are editable in Notebooks; downloads are
            plain text, not encrypted.
          </p>
          <button className="primary">Preview devotional</button>
        </form>
      )}
      {notice && <p role="status">{notice}</p>}
    </section>
  );
}
