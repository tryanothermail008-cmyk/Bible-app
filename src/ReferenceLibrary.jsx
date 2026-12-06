import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  catalog,
  installedPacks,
  readPack,
  removePack,
} from "./reference-packs";
import { fold } from "./hymns";
export default function ReferenceLibrary() {
  const [installed, setInstalled] = useState([]),
    [pack, setPack] = useState(null),
    [data, setData] = useState(null),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [query, setQuery] = useState(""),
    [term, setTerm] = useState(""),
    [selected, setSelected] = useState(null),
    [page, setPage] = useState(0);
  const heading = useRef(null),
    alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    installedPacks()
      .then((x) => {
        if (alive.current) setInstalled(x);
      })
      .catch(() => {
        if (alive.current)
          setNotice("Offline pack storage is unavailable in this browser.");
      });
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    heading.current?.focus();
  }, [selected, data]);
  async function open(p, download) {
    setBusy(true);
    setNotice("");
    try {
      const d = await readPack(p, download);
      if (!alive.current) return;
      setData(d);
      setPack(p);
      setQuery("");
      setTerm("");
      setPage(0);
      setSelected(null);
      setInstalled(await installedPacks());
    } catch (e) {
      if (alive.current) setNotice(e.message);
    } finally {
      if (alive.current) setBusy(false);
    }
  }
  const results = useMemo(() => {
    if (!data) return [];
    const words = fold(term).trim().split(/\s+/).filter(Boolean);
    if (!words.length) return data.entries;
    return data.entries.filter((e) => {
      const text = fold(e.title + " " + e.text);
      return words.every((w) => text.includes(w));
    });
  }, [data, term]);
  return (
    <section className="reference-library">
      <h2 ref={heading} tabIndex={-1}>
        {selected ? selected.title : data ? data.title : "Reference library"}
      </h2>
      <p role="status">{busy ? "Downloading / checking resource…" : notice}</p>
      {data ? (
        <>
          <button
            className="outline"
            onClick={() => {
              if (selected) setSelected(null);
              else {
                setData(null);
                setPack(null);
              }
            }}
          >
            {selected ? "← Back to entries" : "← All resources"}
          </button>
          <p>{pack.notice}</p>
          <a href={pack.source} target="_blank" rel="noopener noreferrer">
            Source (online)
          </a>
          <details>
            <summary>
              Source, licence and coverage notices (available offline)
            </summary>
            <pre className="reference-notices">{data.sourceNotice}</pre>
          </details>
          {selected ? (
            <article className="search-full-text">{selected.text}</article>
          ) : (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setTerm(query);
                  setPage(0);
                }}
              >
                <label htmlFor="reference-query">Search this resource</label>
                <input
                  id="reference-query"
                  maxLength={200}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button className="primary">Find entries</button>
              </form>
              <p>
                {results.length} entries found. Search by headword, Strong’s
                number, passage label or words in the text.
              </p>
              <div className="hymn-list">
                {results.slice(page * 30, page * 30 + 30).map((entry, i) => (
                  <button
                    className="outline"
                    key={i}
                    onClick={() => setSelected(entry)}
                  >
                    {entry.title}
                  </button>
                ))}
              </div>
              <div className="document-tools">
                <button
                  className="outline"
                  disabled={!page}
                  onClick={() => setPage(page - 1)}
                >
                  Previous entries
                </button>
                <span>
                  {page + 1} / {Math.max(1, Math.ceil(results.length / 30))}
                </span>
                <button
                  className="outline"
                  disabled={(page + 1) * 30 >= results.length}
                  onClick={() => setPage(page + 1)}
                >
                  Next entries
                </button>
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <p>
            Historical interpretations and reference works, not Scripture or
            current scholarly consensus. Download individual packs for offline
            reading. They are not included in the app’s required offline
            download or personal backups.
          </p>
          <p>
            These are electronic source copies, not independently verified
            complete printed editions. Matthew Henry, Clarke and Wesley have
            gaps. Barnes covers the New Testament. Easton and Smith omit final
            entries noted in the source notices.
          </p>
          <a
            href="/reference-packs/NOTICES.txt"
            target="_blank"
            rel="noopener noreferrer"
          >
            Read attribution, coverage and redistribution notices
          </a>
          {catalog.map((p) => (
            <article className="saved-card" key={p.id}>
              <h3>{p.title}</h3>
              <p>
                {p.kind} · {p.count.toLocaleString()} entries ·{" "}
                {(p.bytes / 1048576).toFixed(1)} MiB download
              </p>
              <p>{p.notice}</p>
              <div className="document-tools">
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => open(p, !installed.includes(p.id))}
                >
                  {installed.includes(p.id) ? "Open" : "Download & open"}{" "}
                  {p.title}
                </button>
                {installed.includes(p.id) && (
                  <button
                    className="outline"
                    disabled={busy}
                    onClick={async () => {
                      try {
                        await removePack(p);
                        setInstalled(await installedPacks());
                        setNotice(
                          "Offline resource removed. Personal notes are unchanged.",
                        );
                      } catch {
                        setNotice("Could not remove this resource.");
                      }
                    }}
                  >
                    Remove {p.title}
                  </button>
                )}
              </div>
            </article>
          ))}
          <h3>Still awaiting verified import</h3>
          <p>
            The following are reference links only, not installed offline packs:
          </p>
          <ul>
            <li>
              <a
                href="https://www.crosswire.org/sword/modules/ModInfo.jsp?modName=TSK"
                target="_blank"
                rel="noopener noreferrer"
              >
                Treasury of Scripture Knowledge — source/download information
                (online)
              </a>
            </li>
            <li>
              <a
                href="https://www.crosswire.org/sword/modules/ModInfo.jsp?modName=ISBE"
                target="_blank"
                rel="noopener noreferrer"
              >
                Historical ISBE — source/download information (online)
              </a>
            </li>
          </ul>
        </>
      )}
    </section>
  );
}
