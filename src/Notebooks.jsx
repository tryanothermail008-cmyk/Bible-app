import React, { useEffect, useState } from "react";
import { useSaved } from "./local-state";
const blank = {
  title: "",
  body: "",
  folder: "Personal study",
  tags: "",
  link: null,
};
export default function Notebooks({ seed, onOpen, onSeedConsumed }) {
  const [notes, setNotes] = useSaved("notebooks", []),
    [draft, setDraft] = useSaved("notebook-draft", blank),
    [search, setSearch] = useState(""),
    [message, setMessage] = useState("");
  useEffect(() => {
    if (seed) {
      if (
        !draft.body ||
        confirm("Replace the current study draft with a new linked note?")
      )
        setDraft({ ...blank, link: seed, title: seed.label });
      onSeedConsumed?.();
    }
  }, [seed]);
  function save(e) {
    e.preventDefault();
    const note = {
      ...draft,
      id: draft.id || crypto.randomUUID(),
      title: draft.title.trim(),
      folder: draft.folder.trim() || "Personal study",
      tags: draft.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 20),
      updatedAt: Date.now(),
    };
    setNotes([note, ...notes.filter((n) => n.id !== note.id)]);
    setDraft(blank);
    setMessage("Study note saved on this device.");
  }
  const found = notes.filter((n) =>
    [n.title, n.body, n.folder, ...n.tags, n.link?.label || ""]
      .join(" ")
      .toLocaleLowerCase()
      .includes(search.toLocaleLowerCase()),
  );
  return (
    <section className="notebooks">
      <h2>Your study notebooks</h2>
      <p className="small-print">
        Organize reflections by notebook and tags. Drafts stay on this device
        when you navigate away.
      </p>
      <form onSubmit={save} className="prayer-form">
        <label>
          Study note title
          <input
            required
            maxLength={200}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </label>
        <div className="study-fields">
          <label>
            Notebook
            <input
              maxLength={100}
              value={draft.folder}
              onChange={(e) => setDraft({ ...draft, folder: e.target.value })}
              list="notebook-folders"
            />
          </label>
          <datalist id="notebook-folders">
            {[...new Set(notes.map((n) => n.folder))].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </datalist>
          <label>
            Tags (comma-separated)
            <input
              maxLength={300}
              value={draft.tags}
              onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
              placeholder="faith, Sunday message"
            />
          </label>
        </div>
        {draft.link && (
          <p className="small-print">
            Linked to {draft.link.label}{" "}
            <button
              type="button"
              onClick={() => setDraft({ ...draft, link: null })}
            >
              Remove link
            </button>
          </p>
        )}
        <label>
          Study reflection
          <textarea
            required
            maxLength={30000}
            value={draft.body}
            onChange={(e) => setDraft({ ...draft, body: e.target.value })}
          />
        </label>
        <div className="document-tools">
          <button className="primary" type="submit">
            {draft.id ? "Save study changes" : "Save study note"}
          </button>
          <button
            className="outline"
            type="button"
            onClick={() => {
              if (!draft.body || confirm("Discard this draft?"))
                setDraft(blank);
            }}
          >
            Clear draft
          </button>
        </div>
      </form>
      {message && <p role="status">{message}</p>}
      <label className="study-search">
        Search notebooks
        <input
          aria-label="Search notebooks"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes, notebook names or tags"
        />
      </label>
      <div className="saved-grid">
        {found.map((n) => (
          <article className="saved-card" key={n.id}>
            <small>
              {n.folder} · {new Date(n.updatedAt).toLocaleDateString()}
            </small>
            <h3>{n.title}</h3>
            {n.link && (
              <button className="reference" onClick={() => onOpen(n.link)}>
                {n.link.label} →
              </button>
            )}
            <p className="reflection">{n.body}</p>
            <p className="small-print">
              {n.tags.map((t) => "#" + t).join(" ")}
            </p>
            <div className="row">
              <button
                onClick={() => {
                  if (
                    draft.body &&
                    !confirm("Replace the current draft with this note?")
                  )
                    return;
                  setDraft({ ...n, tags: n.tags.join(", ") });
                }}
              >
                Edit study note
              </button>
              <button
                onClick={() => {
                  if (confirm("Delete this study note?"))
                    setNotes(notes.filter((x) => x.id !== n.id));
                }}
              >
                Delete study note
              </button>
            </div>
          </article>
        ))}
      </div>
      {!found.length && (
        <p className="small-print">
          No study notes match. Start one above or link a note from a Bible
          verse.
        </p>
      )}
    </section>
  );
}
