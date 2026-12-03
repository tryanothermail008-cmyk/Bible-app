import PersonalLibrary from "./PersonalLibrary";
import React, { useMemo, useState } from "react";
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
  const results = useMemo(
    () => concordance(library[edition], submitted, book),
    [library, edition, submitted, book],
  );
  const matches = searchHymns(query, topic),
    hymn = hymns.find((h) => h.id === selected);
  return (
    <section className="study-library">
      <div className="eyebrow">SING. EXPLORE. RETURN TO THE WORD.</div>
      <h1>HYMN & Bible study</h1>
      <p>
        Choose one small study activity alongside your daily portion. Hymns and
        videos do not mark chapters read.
      </p>
      <div className="document-tools">
        {["HYMN", "Personal library", "Concordance", "Documentary"].map(
          (name) => (
            <button
              className="outline"
              aria-pressed={view === name}
              key={name}
              onClick={() => setView(name)}
            >
              {name}
            </button>
          ),
        )}
      </div>
      {view === "HYMN" && (
        <>
          <h2>HYMN</h2>
          <p>
            {hymns.length} curated English hymn texts, searchable offline. This
            starter collection is not all Christian hymns. Versions and stanza
            selections differ between hymnals.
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
                onClick={() => setSelected(h.id)}
                aria-pressed={selected === h.id}
              >
                {h.title}
                <small>
                  {h.author} · {h.topic}
                </small>
              </button>
            ))}
          </div>
          {!matches.length && <p>Try a shorter phrase or a different theme.</p>}
          {hymn && (
            <article className="hymn-text">
              <h2>{hymn.title}</h2>
              <p>
                {hymn.author} · {hymn.year} · English
              </p>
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
                {hymn.lyrics.split("\n\n").map((stanza, i) => (
                  <p key={i}>{stanza}</p>
                ))}
              </div>
              <button
                className="primary"
                onClick={() => onRead(hymn.b, hymn.c, "asv")}
              >
                Read alongside: {hymn.reference}
              </button>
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
                        `${hymn.title}\n${hymn.author}\n\n${hymn.lyrics}\n\nText source: ${hymn.source}\nHistorical public-domain text variant. No music or recording included.`,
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
          <p className="small-print">
            Historical public-domain words only. Modern arrangements, recordings
            and revised lyrics may carry separate rights. No recordings or sheet
            music are bundled.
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
