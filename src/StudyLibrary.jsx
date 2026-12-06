import ReferenceLibrary from "./ReferenceLibrary";
import DevotionalBuilder from "./DevotionalBuilder";
import LocalSearch from "./LocalSearch";
import { loadHymnPreferences } from "./hymn-preferences";
import Commentary from "./Commentary";
import PersonalLibrary from "./PersonalLibrary";
import React, { useEffect, useRef, useMemo, useState } from "react";
import { hymns, searchHymns, concordance, fold } from "./hymns";
import { downloadBlob } from "./message-store";
const films = [
  {
    title: "From Jesus to Christ: The First Christians",
    publisher: "PBS FRONTLINE",
    kind: "Historical documentary",
    topic: "Jesus, early Christianity, Roman world",
    url: "https://www.pbs.org/wgbh/frontline/documentary/showsreligion/",
    note: "Two parts: 1h 51m and 1h 53m. Historical-critical perspective; interpretations may differ from your tradition.",
    b: 43,
    c: 0,
    reference: "Acts 1",
  },
  {
    title: "BibleProject video library",
    publisher: "BibleProject",
    kind: "Animated Bible education — not a documentary",
    topic: "Bible books, themes, word studies",
    url: "https://bibleproject.com/videos/all/",
    note: "Christian teaching videos. Choose a short explanation to accompany your reading, not replace it.",
    b: 54,
    c: 2,
    reference: "2 Timothy 3",
  },
];
export default function StudyLibrary({ library, onRead }) {
  const [view, setView] = useState("HYMN"),
    [query, setQuery] = useState(""),
    [topic, setTopic] = useState("all"),
    [selected, setSelected] = useState(null),
    [size, setSize] = useState(22),
    [edition, setEdition] = useState("asv"),
    [word, setWord] = useState(""),
    [submitted, setSubmitted] = useState(""),
    [book, setBook] = useState("all"),
    [page, setPage] = useState(0),
    [filmQuery, setFilmQuery] = useState("");
  const [preferences, setPreferences] = useState(loadHymnPreferences);
  const [shelf, setShelf] = useState("all");
  const [storageError, setStorageError] = useState("");
  const [presenting, setPresenting] = useState(false);
  const [stanza, setStanza] = useState(0);
  function savePreferences(next) {
    try {
      localStorage.setItem("abide-hymns", JSON.stringify(next));
      setPreferences(next);
      setStorageError("");
    } catch {
      setStorageError(
        "Unable to save hymn choices. Device storage may be full or blocked.",
      );
    }
  }
  function openHymn(id) {
    lastHymn.current = id;
    setSelected(id);
    setStanza(0);
    setPresenting(false);
    savePreferences({
      ...preferences,
      recent: [id, ...preferences.recent.filter((item) => item !== id)].slice(
        0,
        30,
      ),
    });
  }
  function toggleHymn(key, id) {
    savePreferences({
      ...preferences,
      [key]: preferences[key].includes(id)
        ? preferences[key].filter((item) => item !== id)
        : [...preferences[key], id],
    });
  }
  function moveHymn(id, offset) {
    const next = [...preferences.set],
      from = next.indexOf(id),
      to = from + offset;
    if (from < 0 || to < 0 || to >= next.length) return;
    [next[from], next[to]] = [next[to], next[from]];
    savePreferences({ ...preferences, set: next });
  }
  const results = useMemo(
    () => concordance(library[edition], submitted, book),
    [library, edition, submitted, book],
  );
  const hymnHeading = useRef(null);
  const lastHymn = useRef(null);
  const returningToList = useRef(false);
  useEffect(() => {
    if (view !== "HYMN") return;
    if (selected) {
      hymnHeading.current?.focus();
      window.scrollTo(0, 0);
    } else if (returningToList.current) {
      returningToList.current = false;
      document.getElementById(`choose-hymn-${lastHymn.current}`)?.focus();
    }
  }, [selected, view]);
  function backToHymns() {
    returningToList.current = true;
    setSelected(null);
    setPresenting(false);
  }
  const filtered = searchHymns(query, topic);
  const matches =
      shelf === "all"
        ? filtered
        : preferences[shelf]
            .map((id) => filtered.find((h) => h.id === id))
            .filter(Boolean),
    hymn = hymns.find((h) => h.id === selected);
  return (
    <section className="study-library">
      <div className="eyebrow">SING. EXPLORE. RETURN TO THE WORD.</div>
      <h1>Apps</h1>
      <p>
        Public study tools: HYMN, Concordance and Commentary. No sign-in or
        personal-library import required. Your Amplified/NKJV copies remain
        separate in Personal library.
      </p>
      <p>
        Choose one small study activity alongside your daily portion. Hymns and
        videos do not mark chapters read.
      </p>
      <div className="document-tools">
        {[
          "HYMN",
          "Search everything",
          "Devotional builder",
          "Concordance",
          "Commentary",
          "Reference library",
          "Documentary",
          "Personal library",
        ].map((name) => (
          <button
            className="outline"
            aria-pressed={view === name}
            key={name}
            onClick={() => setView(name)}
          >
            {name}
          </button>
        ))}
      </div>
      {view === "HYMN" && (
        <>
          {storageError && <p role="alert">{storageError}</p>}
          {!hymn && (
            <>
              <h2>Choose a hymn</h2>
              <label htmlFor="hymn-shelf">My hymn collection</label>
              <select
                id="hymn-shelf"
                value={shelf}
                onChange={(e) => setShelf(e.target.value)}
              >
                <option value="all">All hymns</option>
                <option value="favorites">Favourites</option>
                <option value="recent">Recently opened</option>
                <option value="set">Worship set</option>
              </select>
              <p>
                Favourites and your ordered worship set stay on this device and
                are included in new backups.
              </p>
              <p>
                All {hymns.length} hymns from your supplied hymnbook, publicly
                searchable and readable here without importing. This is that
                collection, not every Christian hymn. Text variants and stanza
                selections are preserved from the upload.
              </p>
              <label htmlFor="hymn-search">Search hymns</label>
              <input
                id="hymn-search"
                type="search"
                maxLength={200}
                placeholder="Title, author, theme or words"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <label htmlFor="hymn-topic">Hymn theme</label>
              <select
                id="hymn-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option value="all">All themes</option>
                {[...new Set(hymns.map((h) => h.topic))].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <p role="status">{matches.length} hymns found</p>
              <div className="hymn-list">
                {matches.map((h) => (
                  <button
                    className="outline"
                    key={h.id}
                    id={`choose-hymn-${h.id}`}
                    onClick={() => {
                      openHymn(h.id);
                    }}
                    aria-pressed={selected === h.id}
                  >
                    {h.title}
                    <small>
                      {h.author} · {h.topic}
                    </small>
                  </button>
                ))}
              </div>
              {!matches.length && (
                <p>Try a shorter phrase or a different theme.</p>
              )}
            </>
          )}
          {hymn && (
            <article
              className={`hymn-text hymn-reading-page ${presenting ? "hymn-presentation" : ""}`}
              aria-label="Hymn reader"
            >
              <button className="outline" onClick={backToHymns}>
                ← Back to hymns
              </button>
              <h2 ref={hymnHeading} tabIndex={-1}>
                {hymn.title}
              </h2>
              <p>
                {hymn.author} · {hymn.year} · English
              </p>
              <div className="hymn-actions">
                <button
                  className="outline"
                  aria-pressed={preferences.favorites.includes(hymn.id)}
                  onClick={() => toggleHymn("favorites", hymn.id)}
                >
                  {preferences.favorites.includes(hymn.id)
                    ? "Remove favourite"
                    : "Save favourite"}
                </button>
                <button
                  className="outline"
                  aria-pressed={preferences.set.includes(hymn.id)}
                  onClick={() => toggleHymn("set", hymn.id)}
                >
                  {preferences.set.includes(hymn.id)
                    ? "Remove from worship set"
                    : "Add to worship set"}
                </button>
                <button
                  className="outline"
                  onClick={() => {
                    setPresenting(!presenting);
                    setStanza(0);
                  }}
                >
                  {presenting ? "Show full hymn" : "Present one stanza"}
                </button>
                <button className="outline" onClick={() => window.print()}>
                  Print hymn
                </button>
                {preferences.set.includes(hymn.id) && (
                  <>
                    <p>
                      Worship set: {preferences.set.indexOf(hymn.id) + 1} of{" "}
                      {preferences.set.length}
                    </p>
                    <button
                      className="outline"
                      disabled={preferences.set.indexOf(hymn.id) === 0}
                      onClick={() => moveHymn(hymn.id, -1)}
                    >
                      Move earlier in set
                    </button>
                    <button
                      className="outline"
                      disabled={
                        preferences.set.indexOf(hymn.id) ===
                        preferences.set.length - 1
                      }
                      onClick={() => moveHymn(hymn.id, 1)}
                    >
                      Move later in set
                    </button>
                    <button
                      className="outline"
                      disabled={preferences.set.indexOf(hymn.id) === 0}
                      onClick={() =>
                        openHymn(
                          preferences.set[preferences.set.indexOf(hymn.id) - 1],
                        )
                      }
                    >
                      Previous hymn in set
                    </button>
                    <button
                      className="outline"
                      disabled={
                        preferences.set.indexOf(hymn.id) ===
                        preferences.set.length - 1
                      }
                      onClick={() =>
                        openHymn(
                          preferences.set[preferences.set.indexOf(hymn.id) + 1],
                        )
                      }
                    >
                      Next hymn in set
                    </button>
                  </>
                )}
              </div>
              {presenting && (
                <div className="hymn-actions">
                  <button
                    className="outline"
                    disabled={stanza === 0}
                    onClick={() => setStanza(stanza - 1)}
                  >
                    Previous stanza
                  </button>
                  <span role="status">
                    Stanza {stanza + 1} of {hymn.lyrics.split("\n\n").length}
                  </span>
                  <button
                    className="outline"
                    disabled={stanza >= hymn.lyrics.split("\n\n").length - 1}
                    onClick={() => setStanza(stanza + 1)}
                  >
                    Next stanza
                  </button>
                </div>
              )}
              <label htmlFor="hymn-size">Hymn text size</label>
              <input
                id="hymn-size"
                type="range"
                min="18"
                max="32"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
              />
              <div style={{ fontSize: size }}>
                {hymn.lyrics.split("\n\n").map((text, i) => (
                  <p
                    key={i}
                    className={
                      presenting && i !== stanza ? "stanza-hidden" : ""
                    }
                  >
                    {text}
                  </p>
                ))}
              </div>
              {Number.isInteger(hymn.b) ? (
                <button
                  className="primary"
                  onClick={() => onRead(hymn.b, hymn.c, "asv")}
                >
                  Read alongside: {hymn.reference}
                </button>
              ) : (
                <p>
                  Source reference: {hymn.reference} (not in the bundled 66-book
                  Bible).
                </p>
              )}
              <p className="small-print">
                Suggested thematic passage, not a claim that every line quotes
                Scripture. Reflect: what does this hymn help you notice in the
                passage?
              </p>
              <button
                className="outline"
                onClick={() =>
                  downloadBlob(
                    new Blob(
                      [
                        `${hymn.title}\n${hymn.author}\n\n${hymn.lyrics}\n\nText source: ${hymn.source}\nText variant from the user-supplied hymnbook. No music or recording included.`,
                      ],
                      { type: "text/plain;charset=utf-8" },
                    ),
                    `${hymn.id}.txt`,
                  )
                }
              >
                Download hymn text
              </button>
              <p>
                <a href={hymn.source} target="_blank" rel="noopener noreferrer">
                  Text source and variant (online)
                </a>
              </p>
            </article>
          )}
          {!hymn && (
            <>
              <p className="small-print">
                Lyrics transcribed from the user-supplied hymnbook for public
                inclusion at the owner’s request. Its history prose is not
                included. Source public-domain labels are not a worldwide rights
                guarantee; translations and modern arrangements may have
                separate rights. No recordings or sheet music are bundled.
              </p>
              <a
                href="https://hymnary.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Explore the wider Hymnary catalog online
              </a>
            </>
          )}
        </>
      )}
      {view === "Devotional builder" && <DevotionalBuilder library={library} />}
      {view === "Search everything" && (
        <LocalSearch library={library} onRead={onRead} />
      )}
      {view === "Reference library" && <ReferenceLibrary />}
      {view === "Commentary" && <Commentary onRead={onRead} />}
      {view === "Concordance" && (
        <>
          <h2>Bible concordance</h2>
          <p>
            Find every matching word occurrence in the selected stored edition.
            Whole-word, case- and accent-insensitive matching; no stemming,
            Greek/Hebrew definitions or Strong’s numbers.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(word);
              setPage(0);
            }}
          >
            <label htmlFor="concordance-word">Concordance word</label>
            <input
              id="concordance-word"
              required
              maxLength={80}
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="e.g. grace"
            />
            <label htmlFor="concordance-edition">Concordance edition</label>
            <select
              id="concordance-edition"
              value={edition}
              onChange={(e) => {
                setEdition(e.target.value);
                setPage(0);
              }}
            >
              {Object.keys(library).map((id) => (
                <option key={id} value={id}>
                  {id.toUpperCase()}
                </option>
              ))}
            </select>
            <label htmlFor="concordance-book">Concordance book</label>
            <select
              id="concordance-book"
              value={book}
              onChange={(e) => {
                setBook(e.target.value);
                setPage(0);
              }}
            >
              <option value="all">All books</option>
              {library[edition].map((b, i) => (
                <option key={i} value={i}>
                  {b.name}
                </option>
              ))}
            </select>
            <button className="primary" type="submit">
              Find word occurrences
            </button>
          </form>
          {results.invalid ? (
            <p role="alert">Enter one word; use Bible search for phrases.</p>
          ) : (
            submitted && (
              <>
                <p role="status">
                  {results.occurrences} occurrences in {results.rows.length}{" "}
                  verses · {edition.toUpperCase()} · “{submitted}”
                </p>
                <p className="small-print">
                  Apostrophes within words are retained. Accent folding can
                  combine distinct Yoruba words. Counts describe this edition,
                  not every translation.
                </p>
                {results.rows.slice(page * 30, page * 30 + 30).map((r) => (
                  <article
                    className="concordance-result"
                    key={`${r.b}:${r.c}:${r.v}`}
                  >
                    <button
                      className="text-button"
                      onClick={() =>
                        onRead(r.b, r.c, edition, {
                          b: r.b,
                          c: r.c,
                          v: r.v,
                          endC: r.c,
                          endV: r.v,
                        })
                      }
                    >
                      {r.label} · {r.count}{" "}
                      {r.count === 1 ? "occurrence" : "occurrences"}
                    </button>
                    <p>{r.text}</p>
                  </article>
                ))}
                <div className="document-tools">
                  <button
                    className="outline"
                    disabled={!page}
                    onClick={() => setPage(page - 1)}
                  >
                    Previous results
                  </button>
                  <span>
                    Page {page + 1} of{" "}
                    {Math.max(1, Math.ceil(results.rows.length / 30))}
                  </span>
                  <button
                    className="outline"
                    disabled={(page + 1) * 30 >= results.rows.length}
                    onClick={() => setPage(page + 1)}
                  >
                    Next results
                  </button>
                </div>
              </>
            )
          )}
        </>
      )}
      {view === "Personal library" && <PersonalLibrary />}
      {view === "Documentary" && (
        <>
          <h2>Bible documentary & video guide</h2>
          <p>
            Curated publisher links, not hosted or downloaded videos. Internet
            is required; playback, regional restrictions and accessibility
            depend on the provider. Historical interpretations are not the same
            as Scripture.
          </p>
          <label htmlFor="film-search">Search documentary resources</label>
          <input
            id="film-search"
            type="search"
            maxLength={200}
            value={filmQuery}
            onChange={(e) => setFilmQuery(e.target.value)}
          />
          {films
            .filter((f) =>
              fold([f.title, f.publisher, f.kind, f.topic].join(" ")).includes(
                fold(filmQuery).trim(),
              ),
            )
            .map((f) => (
              <article className="hymn-text" key={f.url}>
                <small>
                  {f.publisher} · {f.kind}
                </small>
                <h3>{f.title}</h3>
                <p>{f.topic}</p>
                <p>{f.note}</p>
                <a href={f.url} target="_blank" rel="noopener noreferrer">
                  Open publisher website (online)
                </a>
                <p>
                  <button
                    className="outline"
                    onClick={() => onRead(f.b, f.c, "asv")}
                  >
                    Read alongside: {f.reference}
                  </button>
                </p>
                <p className="small-print">
                  Ask: what is directly supported by the passage, and what is
                  the film’s interpretation?
                </p>
              </article>
            ))}
          {!films.some((f) =>
            fold([f.title, f.publisher, f.kind, f.topic].join(" ")).includes(
              fold(filmQuery).trim(),
            ),
          ) && <p>No resources match. Try “Jesus” or “Bible”.</p>}
          <p className="small-print">
            Link inclusion does not imply endorsement, a distribution license,
            or guaranteed availability. No video requests are made until you
            open a publisher link.
          </p>
        </>
      )}
    </section>
  );
}
