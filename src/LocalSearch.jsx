import { availableTranslationIds } from "./translations.js";
import React, { useState, useRef, useEffect } from "react";
import { hymns } from "./hymns";
import { commentary } from "./Commentary";
import { personalStore } from "./personal-library";
import { listMessages } from "./message-store";
import { runLocalSearch, searchCategories } from "./local-search";
export default function LocalSearch({ library, onRead }) {
  const [query, setQuery] = useState(""),
    [category, setCategory] = useState("All"),
    [edition, setEdition] = useState("asv");
  const [result, setResult] = useState(null),
    [selected, setSelected] = useState(null),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [page, setPage] = useState(0);
  const job = useRef(null),
    heading = useRef(null),
    origin = useRef(null);
  useEffect(() => () => job.current?.abort(), []);
  useEffect(() => {
    if (selected) heading.current?.focus();
    else if (origin.current) document.getElementById(origin.current)?.focus();
  }, [selected]);
  function cancel() {
    job.current?.abort();
    setBusy(false);
  }
  function reset() {
    cancel();
    setResult(null);
    setNotice("");
    setPage(0);
  }
  async function search(e) {
    e.preventDefault();
    cancel();
    const controller = new AbortController();
    job.current = controller;
    setBusy(true);
    setResult(null);
    setSelected(null);
    setPage(0);
    setNotice("");
    const warnings = [];
    const read = (key, fallback) => {
      try {
        return JSON.parse(localStorage.getItem("abide-" + key)) || fallback;
      } catch {
        warnings.push(`${key} could not be read`);
        return fallback;
      }
    };
    try {
      const source = { library, hymns, commentary };
      if (category === "All" || category === "Saved notes")
        source.saved = read("saved", {});
      if (category === "All" || category === "Notebooks")
        source.notebooks = read("notebooks", []);
      if (category === "All" || category === "Prayers")
        source.prayers = read("prayers", []);
      if (category === "All" || category === "Messages")
        try {
          source.messages = await listMessages();
        } catch {
          warnings.push("Messages could not be read");
        }
      if (category === "All" || category === "Personal library")
        try {
          source.personal = await personalStore("get");
        } catch {
          warnings.push("Personal library could not be read");
        }
      const found = await runLocalSearch(source, query, {
        category,
        edition,
        signal: controller.signal,
      });
      if (!controller.signal.aborted) {
        setResult(found);
        setNotice(warnings.join(". "));
      }
    } catch (error) {
      if (!controller.signal.aborted)
        setNotice("Search could not finish. No saved data was changed.");
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  if (selected)
    return (
      <article className="local-search-reader">
        <button className="outline" onClick={() => setSelected(null)}>
          ← Back to search results
        </button>
        <h2 ref={heading} tabIndex={-1}>
          {selected.title}
        </h2>
        <p>{selected.category} · Read-only search result</p>
        <div className="search-full-text">{selected.text}</div>
        {Number.isInteger(selected.b) && (
          <button
            className="primary"
            onClick={() => onRead(selected.b, selected.c, selected.edition)}
          >
            Open Bible chapter
          </button>
        )}
      </article>
    );
  return (
    <section aria-label="Search everything">
      <h2>Search everything on this device</h2>
      <p>
        No search terms or results are uploaded. Matches contain all your words,
        ignoring case and accents. Bible search uses the selected edition;
        personal texts retain their PDF page numbers.
      </p>
      <form onSubmit={search}>
        <label htmlFor="local-query">Search all local content</label>
        <input
          id="local-query"
          type="search"
          required
          maxLength={200}
          value={query}
          onChange={(e) => {
            reset();
            setQuery(e.target.value);
          }}
        />
        <label htmlFor="local-category">Search category</label>
        <select
          id="local-category"
          value={category}
          onChange={(e) => {
            reset();
            setCategory(e.target.value);
          }}
        >
          <option>All</option>
          {searchCategories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <label htmlFor="local-edition">Bible search edition</label>
        <select
          id="local-edition"
          value={edition}
          onChange={(e) => {
            reset();
            setEdition(e.target.value);
          }}
        >
          {availableTranslationIds.map((id) => (
            <option value={id} key={id}>
              {id.toUpperCase()}
            </option>
          ))}
        </select>
        <button className="primary" disabled={busy || !query.trim()}>
          Search this device
        </button>
        {busy && (
          <button type="button" className="outline" onClick={cancel}>
            Cancel search
          </button>
        )}
      </form>
      <p role="status">
        {busy
          ? "Searching local content…"
          : result
            ? `${result.rows.length}${result.truncated ? "+" : ""} matches${result.truncated ? " — showing the first 200; narrow your search or choose a category." : "."}`
            : ""}{" "}
        {notice}
      </p>
      {result && (
        <>
          <div className="local-search-results">
            {result.rows.slice(page * 20, page * 20 + 20).map((doc, i) => (
              <button
                className="outline"
                key={`${page}-${i}`}
                id={`local-result-${page}-${i}`}
                onClick={(e) => {
                  origin.current = e.currentTarget.id;
                  setSelected(doc);
                }}
              >
                <strong>{doc.title}</strong>
                <small>{doc.category}</small>
                <span>{(doc.text || "").slice(0, 180)}…</span>
              </button>
            ))}
          </div>
          {result.rows.length > 20 && (
            <div className="document-tools">
              <button
                className="outline"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                Previous results
              </button>
              <span>
                Page {page + 1} of {Math.ceil(result.rows.length / 20)}
              </span>
              <button
                className="outline"
                disabled={(page + 1) * 20 >= result.rows.length}
                onClick={() => setPage(page + 1)}
              >
                Next results
              </button>
            </div>
          )}
          <p className="small-print">
            Saved text only: unsaved drafts and untranscribed audio are not
            searched. Search results are read-only; edit items in their original
            sections.
          </p>
        </>
      )}
    </section>
  );
}
