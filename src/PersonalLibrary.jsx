import { loadReadingPositions, saveReadingPosition } from "./reading-positions";
import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  PERSONAL_LIMIT,
  personalFold,
  personalStore,
  validatePersonal,
} from "./personal-library";
import { downloadBlob } from "./message-store";
export default function PersonalLibrary() {
  const [data, setData] = useState(null),
    [busy, setBusy] = useState(true),
    [notice, setNotice] = useState(""),
    [kind, setKind] = useState("hymns"),
    [query, setQuery] = useState(""),
    [search, setSearch] = useState(""),
    [selected, setSelected] = useState(0),
    [resultPage, setResultPage] = useState(0),
    [jump, setJump] = useState("1");
  const [reading, setReading] = useState(false),
    [last, setLast] = useState(() => loadReadingPositions().personal);
  const readerHeading = useRef(null),
    lastButton = useRef(null);
  useEffect(() => {
    if (reading) readerHeading.current?.focus();
    else if (lastButton.current)
      document.getElementById(lastButton.current)?.focus();
  }, [reading, selected]);
  useEffect(() => {
    let live = true;
    personalStore("get")
      .then((d) => {
        if (live && d) setData(validatePersonal(d));
      })
      .catch(() => {
        if (live)
          setNotice(
            "Personal library could not be loaded. Re-import your original file; stored data has not been deleted.",
          );
      })
      .finally(() => {
        if (live) setBusy(false);
      });
    return () => {
      live = false;
    };
  }, []);
  const items = useMemo(
    () =>
      !data
        ? []
        : kind === "hymns"
          ? data.hymns
          : data.books[Number(kind)]?.pages || [],
    [data, kind],
  );
  const results = useMemo(
    () =>
      items
        .map((entry, index) => ({ entry, index }))
        .filter(({ entry }) =>
          personalFold((entry.title || "") + " " + entry.text).includes(
            personalFold(search).trim(),
          ),
        ),
    [items, search],
  );
  const current = items[selected];
  function openEntry(index, collection = kind) {
    setKind(collection);
    setSelected(index);
    setJump(String(index + 1));
    setReading(true);
    const list =
      collection === "hymns"
        ? data.hymns
        : data.books[Number(collection)]?.pages;
    const position = {
      kind: collection,
      index,
      title:
        collection === "hymns"
          ? "Imported hymns"
          : data.books[Number(collection)]?.title,
      count: list?.length || 0,
    };
    setLast(position);
    try {
      saveReadingPosition("personal", position);
    } catch {
      setNotice("Reading position could not be saved.");
    }
  }
  const resumeItems =
    last &&
    data &&
    (last.kind === "hymns" ? data.hymns : data.books[Number(last.kind)]?.pages);
  const canResume =
    resumeItems &&
    resumeItems.length === last.count &&
    last.index < resumeItems.length &&
    (last.kind === "hymns" ||
      data.books[Number(last.kind)]?.title === last.title);
  function chooseKind(value) {
    setKind(value);
    setQuery("");
    setSearch("");
    setSelected(0);
    setResultPage(0);
    setJump("1");
  }
  if (reading && current)
    return (
      <article className="hymn-text personal-reader">
        <button className="outline" onClick={() => setReading(false)}>
          ← Back to personal collection
        </button>
        <h3 ref={readerHeading} tabIndex={-1}>
          {current.title || data.books[Number(kind)]?.title}
        </h3>
        <p>Source PDF page {current.page}</p>
        <p className="personal-text">
          {current.text ||
            "No text was extracted from this page. Check the original PDF."}
        </p>
        <div className="document-tools">
          <button
            className="outline"
            disabled={selected === 0}
            onClick={() => {
              openEntry(selected - 1);
            }}
          >
            Previous entry
          </button>
          <button
            className="outline"
            disabled={selected + 1 >= items.length}
            onClick={() => {
              openEntry(selected + 1);
            }}
          >
            Next entry
          </button>
        </div>
      </article>
    );
  return (
    <section className="personal-library">
      <h2>Personal library · only on this device</h2>
      <p>
        Import your private collection of hymns, Amplified and NKJV PDF text.
        The file stays in this browser’s storage; Abide does not upload it. On
        shared devices, other users of this browser may read it.
      </p>
      <p className="small-print">
        PDF text is page-based, not validated chapter/verse data. Extraction may
        contain missing text or layout errors. These copies are not used by the
        journey, quizzes, comparison or concordance. Keep the original PDFs for
        verification.
      </p>
      <label htmlFor="personal-import">
        Import personal library file (JSON, up to 25 MiB)
      </label>
      <input
        id="personal-import"
        type="file"
        accept=".json,application/json"
        disabled={busy}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          if (
            data &&
            !confirm(
              "Replace the personal library on this device? Keep an exported copy first.",
            )
          )
            return;
          setBusy(true);
          setNotice("");
          try {
            if (file.size > PERSONAL_LIMIT) throw Error("File exceeds 25 MiB.");
            const next = validatePersonal(JSON.parse(await file.text()));
            await personalStore("put", next);
            setData(next);
            chooseKind("hymns");
            setLast(null);
            try {
              const positions = loadReadingPositions();
              delete positions.personal;
              localStorage.setItem(
                "abide-readingPositions",
                JSON.stringify(positions),
              );
            } catch {}
            setNotice("Personal library saved on this device.");
          } catch (error) {
            setNotice(
              error instanceof SyntaxError
                ? "Invalid JSON. Existing library retained."
                : error.message,
            );
          } finally {
            setBusy(false);
          }
        }}
      />
      <p role="status">{busy ? "Working…" : notice}</p>
      {data && (
        <>
          <p>
            {data.hymns.length} imported hymns · {data.books.length} PDF books
          </p>
          <div className="document-tools">
            <button
              className="outline"
              disabled={busy}
              onClick={() =>
                downloadBlob(
                  new Blob([JSON.stringify(data)], {
                    type: "application/json",
                  }),
                  "abide-personal-library.json",
                )
              }
            >
              Export personal library
            </button>
            <button
              className="outline"
              disabled={busy}
              onClick={async () => {
                if (
                  !confirm(
                    "Remove imported texts from this device? Your main Bible progress is unaffected.",
                  )
                )
                  return;
                setBusy(true);
                try {
                  await personalStore("delete");
                  setData(null);
                  setNotice("Personal library removed.");
                } catch {
                  setNotice("Removal failed. Please try again.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Remove personal library
            </button>
          </div>
          {canResume && (
            <button
              id="personal-resume"
              className="outline"
              onClick={() => {
                lastButton.current = "personal-resume";
                openEntry(last.index, last.kind);
              }}
            >
              Continue personal reading: {last.title} · entry {last.index + 1}
            </button>
          )}
          <label htmlFor="personal-collection">Personal collection</label>
          <select
            id="personal-collection"
            value={kind}
            onChange={(e) => chooseKind(e.target.value)}
          >
            <option value="hymns">
              All imported hymns ({data.hymns.length})
            </option>
            {data.books.map((b, i) => (
              <option key={i} value={String(i)}>
                {b.title} ({b.pages.length} pages)
              </option>
            ))}
          </select>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(query);
              setResultPage(0);
            }}
          >
            <label htmlFor="personal-search">Search personal texts</label>
            <input
              id="personal-search"
              maxLength={200}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Title, lyric or Bible phrase"
            />
            <button className="primary" type="submit">
              Search personal library
            </button>
          </form>
          <p role="status">
            {results.length} {kind === "hymns" ? "hymns" : "pages"} match.
            Search is case- and accent-insensitive within each entry; phrases
            spanning PDF pages will not match.
          </p>
          <div className="hymn-list">
            {results
              .slice(resultPage * 20, resultPage * 20 + 20)
              .map(({ entry, index }) => (
                <button
                  id={`personal-entry-${index}`}
                  key={index}
                  className="outline"
                  onClick={() => {
                    lastButton.current = `personal-entry-${index}`;
                    openEntry(index);
                  }}
                  aria-pressed={selected === index}
                >
                  {entry.title || `PDF page ${entry.page}`}
                </button>
              ))}
          </div>
          <div className="document-tools">
            <button
              className="outline"
              disabled={resultPage === 0}
              onClick={() => setResultPage(resultPage - 1)}
            >
              Previous matches
            </button>
            <span>
              {resultPage + 1} / {Math.max(1, Math.ceil(results.length / 20))}
            </span>
            <button
              className="outline"
              disabled={(resultPage + 1) * 20 >= results.length}
              onClick={() => setResultPage(resultPage + 1)}
            >
              Next matches
            </button>
          </div>
          {kind !== "hymns" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const n = Number(jump);
                if (Number.isInteger(n) && n >= 1 && n <= items.length)
                  openEntry(n - 1);
              }}
            >
              <label htmlFor="personal-page">PDF page number</label>
              <input
                id="personal-page"
                type="number"
                min="1"
                max={items.length}
                required
                value={jump}
                onChange={(e) => setJump(e.target.value)}
              />
              <button className="outline" type="submit">
                Go to PDF page
              </button>
            </form>
          )}
        </>
      )}
      <p className="small-print">
        This collection is separate from the normal Abide backup. Use Export
        personal library and keep your file safely. No encryption or automatic
        sync is provided. Clearing site data can delete it. Import separately on
        each device; offline use needs the app to be prepared first. Source
        history and metadata are reproduced from your file, not independently
        verified.
      </p>
    </section>
  );
}
