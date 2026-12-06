import { readingFonts, comfortSettings } from "./reading-comfort";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Sprout,
  Home,
  BookOpen,
  Compass,
  Bookmark,
  Heart,
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Sun,
  Moon,
  Settings,
  X,
  Check,
  Plus,
  Share2,
  Volume2,
  Square,
  Leaf,
  Mic,
} from "lucide-react";
import "./style.css";
import StudyLibrary from "./StudyLibrary";
import Calendar from "./Calendar";
import BibleJourney from "./BibleJourney";
import Messages from "./Messages";
import InstallApp from "./InstallApp";
import OfflineStatus from "./OfflineStatus";
import { useSaved } from "./local-state";
import { PassageJump, CompareReader, ReadAloud } from "./ReaderTools";
import { parseReference, inPassage } from "./references";
import Notebooks from "./Notebooks";
import BackupPanel from "./BackupPanel";
import {
  translations,
  getTranslation,
  verseKey,
  normalizeSearch,
  verseText,
} from "./translations";
const plans = [
  {
    id: "peace",
    title: "Finding peace in His presence",
    subtitle: "Quiet your heart. Make room for God.",
    days: [
      [18, 1],
      [18, 22],
      [18, 45],
      [18, 90],
      [42, 13],
      [49, 3],
      [22, 25],
    ],
    type: "PEACE & REST",
    color: "sage",
  },
  {
    id: "john",
    title: "Walk with Jesus",
    subtitle: "Discover the heart of Jesus in John.",
    days: Array.from({ length: 21 }, (_, i) => [42, i]),
    type: "GOSPEL JOURNEY",
    color: "clay",
  },
  {
    id: "wisdom",
    title: "A little wisdom, every day",
    subtitle: "31 days in the book of Proverbs.",
    days: Array.from({ length: 31 }, (_, i) => [19, i]),
    type: "EVERYDAY FAITH",
    color: "sand",
  },
];
const nav = [
  ["Today", Home],
  ["Bible", BookOpen],
  ["Plans", Compass],
  ["Saved", Bookmark],
  ["Prayer", Heart],
  ["Messages", Mic],
  ["Apps", Leaf],
];
function App() {
  const [recordingActive, setRecordingActive] = useState(false);
  const [passage, setPassage] = useState(null),
    [compare, setCompare] = useState(false),
    [focusReading, setFocusReading] = useState(false),
    [showAudio, setShowAudio] = useState(false),
    [audioVerse, setAudioVerse] = useState(null),
    [savedView, setSavedView] = useState("verses"),
    [notebookSeed, setNotebookSeed] = useState(null);
  useEffect(() => {
    const warn = () =>
      setNotice(
        "Device storage could not save your changes. Download a backup and free space before continuing.",
      );
    window.addEventListener("abide-storage-error", warn);
    return () => window.removeEventListener("abide-storage-error", warn);
  }, []);
  const [tab, setTab] = useState("Today"),
    [library, setLibrary] = useState(null),
    [translationId, setTranslationId] = useSaved("translation", "asv"),
    [error, setError] = useState(""),
    [position, setPosition] = useSaved("position", [42, 0]),
    [saved, setSaved] = useSaved("saved", {}),
    [progress, setProgress] = useSaved("plans", {}),
    [prayers, setPrayers] = useSaved("prayers", []),
    [settings, setSettings] = useSaved("settings", { size: 21, dark: false }),
    [query, setQuery] = useState(""),
    [modal, setModal] = useState(""),
    [selected, setSelected] = useState(null),
    [note, setNote] = useState(""),
    [prayer, setPrayer] = useState(""),
    [notice, setNotice] = useState("");
  const translation = getTranslation(translationId),
    bible = library?.[translation.id];
  useEffect(() => {
    Promise.all(
      translations
        .filter((t) => t.available)
        .map(async (t) => {
          const r = await fetch(t.file);
          if (!r.ok) throw Error();
          const books = await r.json();
          if (books.length !== 66) throw Error();
          return [t.id, books];
        }),
    )
      .then((entries) => setLibrary(Object.fromEntries(entries)))
      .catch(() =>
        setError(
          "The Bible editions could not load. Reconnect and reload to try again.",
        ),
      );
    return () => window.speechSynthesis?.cancel();
  }, []);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(""), 3500);
      return () => clearTimeout(t);
    }
  }, [notice]);
  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement;
    const onKey = (e) => {
      if (e.key === "Escape") setModal("");
      if (e.key === "Tab") {
        const items = [
          ...document.querySelectorAll(
            ".modal button,.modal input,.modal textarea,.modal select",
          ),
        ].filter((el) => !el.disabled);
        if (!items.length) return;
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [modal]);
  const [bi, ci] = position,
    book = bible?.[bi],
    chapter = book?.chapters[ci];
  function open(b, c, focus = null) {
    setPassage(focus);
    setPosition([b, c]);
    setTab("Bible");
    setModal("");
    setSelected(null);
    window.scrollTo(0, 0);
  }
  function changeChapter(delta) {
    if (ci + delta < 0) {
      if (bi > 0) open(bi - 1, bible[bi - 1].chapters.length - 1);
    } else if (ci + delta >= book.chapters.length) {
      if (bi < 65) open(bi + 1, 0);
    } else open(bi, ci + delta, passage);
  }
  function selectVerse(b, c, v) {
    setSelected([b, c, v]);
    setNote(saved[verseKey(translation.id, b, c, v)]?.note || "");
    setModal("verse");
  }
  function changeTranslation(id) {
    setTranslationId(id);
    setSelected(null);
    setModal("");
  }
  function openSaved(s) {
    changeTranslation(s.translation || "asv");
    open(s.b, s.c);
  }
  function savedText(s) {
    return (
      s.text ??
      library?.[s.translation || "asv"]?.[s.b]?.chapters[s.c]?.[s.v] ??
      "Saved text unavailable"
    );
  }
  function savedBook(s) {
    return (
      s.bookName ?? library?.[s.translation || "asv"]?.[s.b]?.name ?? "Book"
    );
  }
  function saveVerse(highlight = false) {
    const [b, c, v] = selected,
      key = verseKey(translation.id, b, c, v);
    setSaved({
      ...saved,
      [key]: {
        b,
        c,
        v,
        note,
        translation: translation.id,
        text: bible[b].chapters[c][v],
        bookName: bible[b].name,
        highlight: highlight || saved[key]?.highlight || false,
      },
    });
    setModal("");
    setNotice("Verse saved to your collection");
  }
  function jump(range) {
    setCompare(false);
    open(range.b, range.c, range);
  }
  useEffect(() => {
    if (tab === "Bible" && passage && !compare) {
      const id = ci === passage.c ? passage.v : 0;
      requestAnimationFrame(() =>
        document
          .getElementById(`verse-${id}`)
          ?.scrollIntoView({ block: "center" }),
      );
    }
  }, [tab, bi, ci, passage, compare]);
  let results = [];
  let total = 0;
  if (query.trim().length > 1 && bible) {
    const q = normalizeSearch(query.trim());
    bible.forEach((b, bIndex) =>
      b.chapters.forEach((c, cIndex) =>
        c.forEach((text, v) => {
          if (
            text &&
            (normalizeSearch(text).includes(q) ||
              normalizeSearch(`${b.name} ${cIndex + 1}:${v + 1}`) === q ||
              normalizeSearch(
                `${b.englishName || b.name} ${cIndex + 1}:${v + 1}`,
              ) === q)
          ) {
            total++;
            if (results.length < 60)
              results.push({ b: bIndex, c: cIndex, v, text });
          }
        }),
      ),
    );
  }
  if (query.trim() && bible) {
    try {
      const range = parseReference(query, bible);
      results = [];
      total = 0;
      for (let c = range.c; c <= range.endC; c++)
        for (
          let v = c === range.c ? range.v : 0;
          v <=
          (c === range.endC
            ? range.endV
            : bible[range.b].chapters[c].length - 1);
          v++
        ) {
          const text = bible[range.b].chapters[c][v];
          if (text) {
            total++;
            if (results.length < 60) results.push({ b: range.b, c, v, text });
          }
        }
    } catch {}
  }
  useEffect(() => {
    if (!focusReading || tab !== "Bible" || modal) return;
    document.querySelector(".focus-controls button")?.focus();
    const escape = (event) => {
      if (event.key === "Escape" && !modal) setFocusReading(false);
    };
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, [focusReading, tab, modal]);
  const activePlan = plans.find((p) => progress[p.id] !== undefined),
    currentPlan = activePlan || plans[0];
  return (
    <div
      className={`${settings.dark ? "app dark" : "app"} ${comfortSettings(settings).contrast ? "higher-contrast" : ""} ${tab === "Bible" && focusReading ? "focus-reading" : ""}`}
      style={{
        "--reading-font": readingFonts[comfortSettings(settings).font],
        "--reading-spacing": comfortSettings(settings).spacing,
        "--reading-width": {
          narrow: "620px",
          standard: "820px",
          wide: "1100px",
        }[comfortSettings(settings).width],
        "--reading-size": `${settings.size}px`,
      }}
    >
      {tab === "Bible" && focusReading && (
        <div className="focus-controls">
          <button className="outline" onClick={() => setFocusReading(false)}>
            Exit focused reading
          </button>
          <button className="outline" onClick={() => setModal("settings")}>
            Reading preferences
          </button>
          {recordingActive && (
            <button
              className="outline"
              onClick={() => {
                setFocusReading(false);
                setTab("Messages");
              }}
            >
              Return to active recording
            </button>
          )}
        </div>
      )}
      <aside>
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setTab("Today");
          }}
        >
          <Sprout /> abide<span>BIBLE & DAILY DEVOTION</span>
        </a>
        <div className="nav-label">YOUR DAILY WALK</div>
        <nav>
          {nav.map(([name, Icon]) => (
            <button
              key={name}
              className={tab === name ? "active" : ""}
              onClick={() => {
                setTab(name);
                setModal("");
              }}
            >
              <Icon size={20} />
              {name}
              {name === "Saved" && Object.keys(saved).length > 0 && (
                <small>{Object.keys(saved).length}</small>
              )}
            </button>
          ))}
        </nav>
        <div className="side-quote">
          <Leaf size={26} />
          <p>
            Rooted in the Word.
            <br />
            Growing in grace.
          </p>
          <span>A little closer, every day.</span>
        </div>
        <button className="settings" onClick={() => setModal("settings")}>
          <Settings size={18} /> Reading preferences
        </button>
        <div className="profile">
          <span className="avatar">Y</span>
          <div>
            Your quiet place<small>Saved on this device</small>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <span>
            {tab === "Today"
              ? "MAKE SPACE FOR WHAT MATTERS"
              : tab.toUpperCase()}
          </span>
          <div>
            <InstallApp />
            {recordingActive && (
              <button
                className="recording-badge"
                aria-label="Return to active recording"
                onClick={() => setTab("Messages")}
              >
                ● <span>Recording session</span>
              </button>
            )}
            <button
              aria-label="Search Bible"
              onClick={() => setModal("search")}
            >
              <Search size={20} />
            </button>
            <button
              aria-label="Toggle dark mode"
              onClick={() => setSettings({ ...settings, dark: !settings.dark })}
            >
              {settings.dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <span className="avatar">Y</span>
          </div>
        </header>
        <OfflineStatus />
        {error ? (
          <div className="empty">
            {error}
            <button onClick={() => location.reload()}>Reload</button>
          </div>
        ) : !bible ? (
          <div className="empty">Opening your Bible…</div>
        ) : (
          <div className="content">
            <Messages
              visible={tab === "Messages"}
              onRecordingChange={setRecordingActive}
            />
            <Calendar onShow={()=>setTab("Calendar")} visible={tab === "Calendar"} library={library} onRead={(b,c,id,focus)=>{setTranslationId(id);open(b,c,focus);}} />
            {(tab === "Today" || tab === "Apps") && <button className="outline" onClick={()=>setTab("Calendar")}>Open calendar</button>}
            {tab === "Today" && (
              <>
                <div className="greeting">
                  <div>
                    <div className="eyebrow">
                      {new Intl.DateTimeFormat("en", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })
                        .format(new Date())
                        .toUpperCase()}
                    </div>
                    <h1>A little closer, every day.</h1>
                    <p>
                      Take a breath. Find stillness. Let His Word meet you here.
                    </p>
                  </div>
                  <span className="pill">
                    <Sun size={16} /> A moment for your soul
                  </span>
                </div>
                <section
                  className="daily-shortcuts"
                  aria-label="Daily shortcuts"
                >
                  <button className="primary" onClick={() => open(bi, ci)}>
                    Continue reading · {bible[bi].name} {ci + 1}
                  </button>
                  <button className="outline" onClick={() => setTab("Apps")}>
                    Hymns & study tools
                  </button>
                  <button className="outline" onClick={() => setTab("Prayer")}>
                    Prayer journal
                  </button>
                </section>
                <BibleJourney
                  library={library}
                  onRead={(b, c, id) => {
                    setTranslationId(id);
                    open(b, c);
                  }}
                />
                <section className="verse-hero">
                  <div className="hero-landscape">
                    <div className="sun-disc" />
                    <div className="hill hill-one" />
                    <div className="hill hill-two" />
                    <div className="hill hill-three" />
                  </div>
                  <div className="hero-copy">
                    <span className="eyebrow">✧ &nbsp; TODAY’S SCRIPTURE</span>
                    <blockquote>“{bible[18].chapters[45][9]}”</blockquote>
                    <span>
                      {bible[18].name.toUpperCase()} 46:10 · {translation.code}
                    </span>
                    <div className="hero-actions">
                      <button onClick={() => open(18, 45)}>
                        Read chapter <ArrowRight size={17} />
                      </button>
                      <button
                        className="hero-save"
                        aria-label="Save today's verse"
                        onClick={() => selectVerse(18, 45, 9)}
                      >
                        <Bookmark size={19} />
                      </button>
                    </div>
                  </div>
                </section>
                <div className="dashboard-grid">
                  <div>
                    <div className="section-title">
                      <h2>Pick up where you left off</h2>
                      <BookOpen size={19} />
                    </div>
                    <button
                      className="continue-card"
                      onClick={() => open(bi, ci)}
                    >
                      <div className="book-icon">
                        <BookOpen />
                      </div>
                      <div>
                        <small>CONTINUE READING</small>
                        <h3>
                          {book.name} {ci + 1}
                        </h3>
                        <p>{translation.name}</p>
                      </div>
                      <ArrowRight />
                    </button>
                    <div className="section-title">
                      <h2>A rhythm of daily faith</h2>
                      <button onClick={() => setTab("Plans")}>
                        Explore plans <ArrowRight size={15} />
                      </button>
                    </div>
                    <div className={"featured-plan " + currentPlan.color}>
                      <div className="plan-art">
                        <Sprout size={74} strokeWidth={0.8} />
                        <span>
                          GROW
                          <br />
                          IN GRACE
                        </span>
                      </div>
                      <div className="plan-info">
                        <small>
                          {currentPlan.days.length} DAY READING PLAN
                        </small>
                        <h3>{currentPlan.title}</h3>
                        <p>{currentPlan.subtitle}</p>
                        <button
                          onClick={() => {
                            if (progress[currentPlan.id] === undefined)
                              setProgress({ ...progress, [currentPlan.id]: 0 });
                            setTab("Plans");
                          }}
                        >
                          {activePlan ? "Continue plan" : "Start this journey"}{" "}
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="section-title">
                      <h2>Your quiet moments</h2>
                    </div>
                    <button
                      className="moment"
                      onClick={() => {
                        setTab("Bible");
                        setNotice(
                          "Use Listen for device-generated read-aloud.",
                        );
                      }}
                    >
                      <span className="round-icon">
                        <Headphones />
                      </span>
                      <div>
                        <h3>Let the Word speak</h3>
                        <p>Slow down with read-aloud.</p>
                        <small>OPEN THE BIBLE →</small>
                      </div>
                    </button>
                    <button
                      className="moment prayer-card"
                      onClick={() => setTab("Prayer")}
                    >
                      <span className="round-icon">
                        <Heart />
                      </span>
                      <div>
                        <h3>Bring it to God</h3>
                        <p>A space for what’s on your heart.</p>
                        <small>YOUR PRAYER JOURNAL →</small>
                      </div>
                    </button>
                    <div className="gentle-note">
                      <Sprout size={20} />
                      <p>
                        No rush. No catching up.
                        <br />
                        Just you, God, and this moment.
                      </p>
                    </div>
                  </div>
                </div>
                <footer>
                  <Sprout size={15} /> MADE FOR YOUR DAILY WALK{" "}
                  <span>{translation.code} · 66 books · No account needed</span>
                </footer>
              </>
            )}
            {tab === "Bible" && (
              <>
                <div className="page-heading">
                  <div>
                    <div className="eyebrow">THE LIVING WORD</div>
                    <h1>Your Bible, your quiet place.</h1>
                  </div>
                  <button
                    className="outline"
                    onClick={() => setModal("settings")}
                  >
                    Aa
                  </button>
                </div>
                {!focusReading && (
                  <button
                    className="outline"
                    onClick={() => setFocusReading(true)}
                  >
                    Focus on reading
                  </button>
                )}
                <PassageJump bible={bible} onJump={jump} />
                <div className="verse-picker-row">
                  <label htmlFor="verse-picker">Select a verse to read</label>
                  <select
                    id="verse-picker"
                    aria-label="Verse"
                    value={
                      passage && passage.b === bi && passage.c === ci
                        ? passage.v
                        : ""
                    }
                    onChange={(e) => {
                      if (e.target.value === "") return;
                      const v = Number(e.target.value);
                      setCompare(false);
                      open(bi, ci, { b: bi, c: ci, v, endC: ci, endV: v });
                    }}
                  >
                    <option value="">Go to verse…</option>
                    {chapter.map((text, v) => (
                      <option value={v} key={v} disabled={!text}>
                        Verse {v + 1}
                        {!text ? " (not present)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="reader-toolbar">
                  <select
                    aria-label="Book"
                    value={bi}
                    onChange={(e) => open(+e.target.value, 0)}
                  >
                    {bible.map((b, i) => (
                      <option value={i} key={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Chapter"
                    value={ci}
                    onChange={(e) => open(bi, +e.target.value)}
                  >
                    {book.chapters.map((_, i) => (
                      <option value={i} key={i}>
                        Chapter {i + 1}
                      </option>
                    ))}
                  </select>

                  <button
                    className="translation translation-chooser"
                    aria-label="Choose translation"
                    onClick={() => setModal("translations")}
                  >
                    {translation.code} ▾
                  </button>
                  <button
                    onClick={() => {
                      setShowAudio(!showAudio);
                      setAudioVerse(null);
                    }}
                  >
                    {showAudio ? "Hide audio controls" : "Listen"}
                  </button>
                  <button
                    aria-pressed={compare}
                    onClick={() => setCompare(!compare)}
                  >
                    {compare ? "Single edition" : "Compare editions"}
                  </button>
                </div>
                {showAudio && (
                  <ReadAloud
                    chapter={chapter}
                    language={translation.speech}
                    onVerse={setAudioVerse}
                    identity={`${translation.id}:${bi}:${ci}`}
                  />
                )}
                <div className="reader">
                  <div className="eyebrow">
                    {translation.name.toUpperCase()}
                  </div>
                  <h1>
                    {book.name} {ci + 1}
                  </h1>
                  <p className="reader-hint">
                    Tap a verse to save, highlight, or reflect.
                  </p>
                  {passage && (
                    <p className="small-print">
                      Selected passage: {book.name} {passage.c + 1}:
                      {passage.v + 1}–{passage.endC + 1}:{passage.endV + 1}{" "}
                      <button onClick={() => setPassage(null)}>
                        Clear selection
                      </button>
                    </p>
                  )}
                  {compare ? (
                    <CompareReader
                      library={library}
                      primary={translation.id}
                      b={bi}
                      c={ci}
                    />
                  ) : (
                    chapter.map((v, i) => (
                      <button
                        id={`verse-${i}`}
                        lang={translation.speech}
                        style={{ fontSize: settings.size }}
                        className={
                          "verse " +
                          (inPassage(passage, bi, ci, i)
                            ? "passage-selected "
                            : "") +
                          (audioVerse === i ? "audio-active " : "") +
                          (saved[verseKey(translation.id, bi, ci, i)]?.highlight
                            ? "highlighted"
                            : "")
                        }
                        disabled={!v}
                        onClick={() => selectVerse(bi, ci, i)}
                        key={i}
                      >
                        <sup>{i + 1}</sup>
                        {verseText(v)}
                        {saved[verseKey(translation.id, bi, ci, i)] && (
                          <Bookmark size={13} />
                        )}
                      </button>
                    ))
                  )}
                  <div className="reader-nav">
                    <button
                      disabled={bi === 0 && ci === 0}
                      onClick={() => changeChapter(-1)}
                    >
                      <ChevronLeft size={18} /> Previous
                    </button>
                    <button
                      disabled={bi === 65 && ci === book.chapters.length - 1}
                      onClick={() => changeChapter(1)}
                    >
                      Next chapter <ChevronRight size={18} />
                    </button>
                  </div>
                  <small>
                    {translation.credit}{" "}
                    {translation.license && (
                      <a
                        href={translation.license}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Full notice & source
                      </a>
                    )}
                  </small>
                  <small>
                    Read-aloud uses your device’s voice, not a recorded
                    audiobook. A {translation.language} voice must be installed
                    for appropriate pronunciation. Offline availability depends
                    on that voice.
                  </small>
                </div>
              </>
            )}
            {tab === "Apps" && (
              <StudyLibrary
                library={library}
                onRead={(b, c, id, focus) => {
                  setTranslationId(id);
                  open(b, c, focus);
                }}
              />
            )}
            {tab === "Plans" && (
              <>
                <div className="eyebrow">ONE DAY AT A TIME</div>
                <h1>Grow a little deeper.</h1>
                <p className="intro">
                  Simple Scripture journeys for every season of life.
                </p>
                <BibleJourney
                  library={library}
                  onRead={(b, c, id) => {
                    setTranslationId(id);
                    open(b, c);
                  }}
                />
                <h2>Optional shorter journeys</h2>
                <div className="plan-grid">
                  {plans.map((p) => {
                    const day = progress[p.id],
                      started = day !== undefined,
                      done = day >= p.days.length;
                    return (
                      <article className={"plan-tile " + p.color} key={p.id}>
                        <div className="tile-art">
                          <Sprout size={65} strokeWidth={1} />
                          <span>{p.type}</span>
                        </div>
                        <div className="tile-body">
                          <small>
                            {p.days.length} DAYS · SCRIPTURE READING
                          </small>
                          <h2>{p.title}</h2>
                          <p>{p.subtitle}</p>
                          {started && (
                            <>
                              <progress max={p.days.length} value={day} />
                              <p>
                                {day} of {p.days.length} readings completed
                              </p>
                            </>
                          )}
                          {!started ? (
                            <button
                              className="primary"
                              onClick={() =>
                                setProgress({ ...progress, [p.id]: 0 })
                              }
                            >
                              Start plan <Plus size={16} />
                            </button>
                          ) : done ? (
                            <div className="complete">
                              <Check size={18} /> Journey complete
                            </div>
                          ) : (
                            <>
                              <button
                                className="primary"
                                onClick={() => open(...p.days[day])}
                              >
                                Read day {day + 1} <ArrowRight size={16} />
                              </button>
                              <button
                                className="text-button"
                                onClick={() =>
                                  setProgress({ ...progress, [p.id]: day + 1 })
                                }
                              >
                                <Check size={16} /> Mark day {day + 1} complete
                              </button>
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
            {tab === "Saved" && (
              <>
                <div className="eyebrow">KEEP THE WORD CLOSE</div>
                <h1>Verses to return to.</h1>
                <p className="intro">
                  Your bookmarks, highlights, and reflections. Private to this
                  browser.
                </p>
                <div className="document-tools">
                  <button
                    className="outline"
                    aria-pressed={savedView === "verses"}
                    onClick={() => setSavedView("verses")}
                  >
                    Saved verses
                  </button>
                  <button
                    className="outline"
                    aria-pressed={savedView === "notebooks"}
                    onClick={() => setSavedView("notebooks")}
                  >
                    Study notebooks
                  </button>
                  <button
                    className="outline"
                    onClick={() => setModal("backup")}
                  >
                    Back up & restore
                  </button>
                </div>
                {savedView === "notebooks" ? (
                  <Notebooks
                    seed={notebookSeed}
                    onSeedConsumed={() => setNotebookSeed(null)}
                    onOpen={(link) => {
                      changeTranslation(link.translation);
                      jump({
                        b: link.b,
                        c: link.c,
                        v: link.v,
                        endC: link.c,
                        endV: link.v,
                      });
                    }}
                  />
                ) : Object.keys(saved).length === 0 ? (
                  <div className="empty">
                    <Bookmark size={36} />
                    <h2>Start a collection that speaks to you.</h2>
                    <p>Tap any verse in the Bible to save it here.</p>
                    <button className="primary" onClick={() => setTab("Bible")}>
                      Open your Bible
                    </button>
                  </div>
                ) : (
                  <div className="saved-grid">
                    {Object.entries(saved).map(([key, s]) => (
                      <article className="saved-card" key={key}>
                        <button
                          className="reference"
                          onClick={() => openSaved(s)}
                        >
                          {savedBook(s)} {s.c + 1}:{s.v + 1} ·{" "}
                          {getTranslation(s.translation).code}{" "}
                          <ArrowRight size={15} />
                        </button>
                        <blockquote lang={getTranslation(s.translation).speech}>
                          {savedText(s)}
                        </blockquote>
                        {s.translation === "oycb" && (
                          <small className="saved-credit">
                            © 2009, 2017 Biblica, Inc. · CC BY-SA 4.0 ·{" "}
                            <a
                              href="/licenses/oycb.txt"
                              target="_blank"
                              rel="noreferrer"
                            >
                              Source & changes
                            </a>
                          </small>
                        )}
                        {s.note && <p className="reflection">{s.note}</p>}
                        <div className="row">
                          <button
                            onClick={() => {
                              changeTranslation(s.translation || "asv");
                              setSelected([s.b, s.c, s.v]);
                              setNote(s.note || "");
                              setModal("verse");
                            }}
                          >
                            Edit reflection
                          </button>
                          <button
                            aria-label={
                              "Remove " +
                              savedBook(s) +
                              " " +
                              (s.c + 1) +
                              ":" +
                              (s.v + 1)
                            }
                            onClick={() => {
                              const next = { ...saved };
                              delete next[key];
                              setSaved(next);
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
            {tab === "Prayer" && (
              <>
                <div className="eyebrow">HE IS LISTENING</div>
                <h1>Bring your heart.</h1>
                <p className="intro">
                  Gratitude, hopes, and the things too heavy to carry alone.
                </p>
                <form
                  className="prayer-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!prayer.trim()) return;
                    setPrayers([
                      { id: Date.now(), text: prayer.trim(), answered: false },
                      ...prayers,
                    ]);
                    setPrayer("");
                  }}
                >
                  <label htmlFor="prayer">What’s on your heart today?</label>
                  <textarea
                    id="prayer"
                    value={prayer}
                    onChange={(e) => setPrayer(e.target.value)}
                    placeholder="Dear God…"
                    required
                    maxLength={5000}
                  />
                  <div className="row">
                    <small>Only saved in this browser. No cloud backup.</small>
                    <button className="primary" type="submit">
                      <Plus size={17} /> Add prayer
                    </button>
                  </div>
                </form>
                {prayers.map((p) => (
                  <article className="prayer-entry" key={p.id}>
                    <small>{new Date(p.id).toLocaleDateString()}</small>
                    <p>{p.text}</p>
                    <div className="row">
                      <button
                        onClick={() =>
                          setPrayers(
                            prayers.map((x) =>
                              x.id === p.id
                                ? { ...x, answered: !x.answered }
                                : x,
                            ),
                          )
                        }
                      >
                        {p.answered ? <Check size={17} /> : <Heart size={17} />}{" "}
                        {p.answered ? "Answered" : "Mark as answered"}
                      </button>
                      <button
                        onClick={() =>
                          setPrayers(prayers.filter((x) => x.id !== p.id))
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </>
            )}
          </div>
        )}
      </main>
      <div className="mobile-nav">
        {nav.map(([n, I]) => (
          <button
            key={n}
            className={n === tab ? "active" : ""}
            onClick={() => setTab(n)}
          >
            <I size={20} />
            {n}
          </button>
        ))}
      </div>
      {notice && (
        <div role="status" className="toast">
          {notice}
        </div>
      )}
      {modal && (
        <div className="overlay" onClick={() => setModal("")}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={
              modal === "backup"
                ? "Back up and restore"
                : modal === "verse"
                  ? "Verse actions"
                  : modal === "search"
                    ? "Search Bible"
                    : modal === "translations"
                      ? "Bible translations"
                      : "Reading preferences"
            }
            onClick={(e) => e.stopPropagation()}
          >
            <button
              autoFocus
              className="close"
              aria-label="Close"
              onClick={() => setModal("")}
            >
              <X />
            </button>
            {modal === "search" && (
              <>
                <h2>Find a little light.</h2>
                <p>
                  Search {translation.code}: a word, phrase, or reference (John
                  3:16). Yoruba searches also work without tone marks.
                </p>
                <input
                  aria-label="Search Scripture"
                  placeholder="Try grace, hope, or John 3:16"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <div className="search-results">
                  {query.trim().length > 1 ? (
                    <>
                      <small>
                        {total} matches
                        {total > 60
                          ? " · Showing first 60; refine your search"
                          : ""}
                      </small>
                      {results.map((r) => (
                        <button
                          key={`${r.b}:${r.c}:${r.v}`}
                          onClick={() =>
                            jump({
                              b: r.b,
                              c: r.c,
                              v: r.v,
                              endC: r.c,
                              endV: r.v,
                            })
                          }
                        >
                          <strong>
                            {bible[r.b].name} {r.c + 1}:{r.v + 1}
                          </strong>
                          <p lang={translation.speech}>{r.text}</p>
                        </button>
                      ))}
                    </>
                  ) : (
                    <p>Enter at least two characters to search all 66 books.</p>
                  )}
                </div>
              </>
            )}
            {modal === "translations" && (
              <>
                <div className="eyebrow">ONE WORD. MANY LANGUAGES.</div>
                <h2>Choose your Bible.</h2>
                <p>
                  Openly distributable texts are available offline after the
                  first online load. The requested modern editions below are not
                  bundled without verified permission.
                </p>
                <div className="translation-list">
                  {translations.map((t) => (
                    <article key={t.id} className="translation-entry">
                      <div className="row">
                        <strong>
                          {t.code} · {t.name}
                        </strong>
                        {t.available ? (
                          <button
                            className="outline"
                            onClick={() => changeTranslation(t.id)}
                          >
                            {t.id === translation.id
                              ? "Selected"
                              : "Read " + t.code}
                          </button>
                        ) : (
                          <span className="license-status">Not available</span>
                        )}
                      </div>
                      {t.nativeName && <p lang="yo">{t.nativeName}</p>}
                      <small>
                        {t.language} ·{" "}
                        {t.available
                          ? "Bundled · offline"
                          : "Requested · permission not verified"}
                      </small>
                      <p>
                        {t.details ||
                          "No openly licensed full-text source verified for this edition. An open-source app or repository does not grant text redistribution rights."}
                      </p>
                      {t.source && (
                        <a
                          className="translation-source"
                          href={t.source}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Reviewed Beblia source (not installed)
                        </a>
                      )}
                      {t.license && (
                        <a href={t.license} target="_blank" rel="noreferrer">
                          Copyright, source & license
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              </>
            )}
            {modal === "backup" && library && (
              <BackupPanel
                library={library}
                recordingActive={recordingActive}
              />
            )}
            {modal === "settings" && (
              <>
                <h2>Make yourself at home.</h2>
                <button className="outline" onClick={() => setModal("backup")}>
                  Back up & restore
                </button>
                <label className="setting-row">
                  Text size{" "}
                  <input
                    aria-label="Text size"
                    type="range"
                    min="16"
                    max="32"
                    value={settings.size}
                    onChange={(e) =>
                      setSettings({ ...settings, size: +e.target.value })
                    }
                  />
                  {settings.size}px
                </label>
                <label htmlFor="reading-font">Reading font</label>
                <select
                  id="reading-font"
                  value={comfortSettings(settings).font}
                  onChange={(e) =>
                    setSettings({ ...settings, font: e.target.value })
                  }
                >
                  <option value="serif">Classic serif</option>
                  <option value="sans">Simple sans serif</option>
                  <option value="system">Device font</option>
                </select>
                <label htmlFor="reading-spacing">Line spacing</label>
                <select
                  id="reading-spacing"
                  value={comfortSettings(settings).spacing}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      spacing: Number(e.target.value),
                    })
                  }
                >
                  <option value={1.5}>Compact</option>
                  <option value={1.85}>Comfortable</option>
                  <option value={2.2}>Spacious</option>
                </select>
                <label htmlFor="reading-width">Reading width</label>
                <select
                  id="reading-width"
                  value={comfortSettings(settings).width}
                  onChange={(e) =>
                    setSettings({ ...settings, width: e.target.value })
                  }
                >
                  <option value="narrow">Narrow</option>
                  <option value="standard">Standard</option>
                  <option value="wide">Wide</option>
                </select>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={comfortSettings(settings).contrast}
                    onChange={(e) =>
                      setSettings({ ...settings, contrast: e.target.checked })
                    }
                  />{" "}
                  Higher contrast
                </label>
                <p>
                  Font and spacing apply to Bible, hymn and search-result
                  reading. Width is a maximum; small screens remain fluid.
                </p>
                <p
                  style={{
                    fontSize: settings.size,
                    fontFamily: readingFonts[comfortSettings(settings).font],
                    lineHeight: comfortSettings(settings).spacing,
                  }}
                >
                  Your word is a lamp to my feet.
                </p>
                <button
                  className="outline"
                  onClick={() =>
                    setSettings({ ...settings, dark: !settings.dark })
                  }
                >
                  {settings.dark
                    ? "Use light appearance"
                    : "Use dark appearance"}
                </button>
                <hr />
                <p>
                  {translation.code} · {translation.name}. 66-book edition.
                </p>
                <button
                  className="outline"
                  onClick={() => setModal("translations")}
                >
                  Choose Bible translation
                </button>
                <p>
                  Offline Bible files prepare automatically in the background
                  when you open the app online.
                </p>
                <small>
                  Notes and prayers live on this device. Clearing browser data
                  removes them. ASV, KJV and OYCB are bundled for offline
                  reading. Other requested editions need verified redistribution
                  permission. Cloud sync is not included.
                </small>
              </>
            )}
            {modal === "verse" && selected && bible && (
              <>
                <div className="eyebrow">PAUSE & REFLECT</div>
                <h2>
                  {bible[selected[0]].name} {selected[1] + 1}:{selected[2] + 1}{" "}
                  · {translation.code}
                </h2>
                <blockquote lang={translation.speech}>
                  {bible[selected[0]].chapters[selected[1]][selected[2]]}
                </blockquote>
                <button
                  className="outline"
                  onClick={() => {
                    const [b, c, v] = selected;
                    setNotebookSeed({
                      b,
                      c,
                      v,
                      translation: translation.id,
                      label: `${bible[b].name} ${c + 1}:${v + 1} · ${translation.code}`,
                    });
                    setSavedView("notebooks");
                    setTab("Saved");
                    setModal("");
                  }}
                >
                  Add linked study note
                </button>
                <label htmlFor="note">Your reflection</label>
                <textarea
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="What is this verse saying to you?"
                  maxLength={5000}
                />
                <div className="verse-actions">
                  <button className="primary" onClick={() => saveVerse()}>
                    <Bookmark size={16} /> Save
                  </button>
                  <button className="outline" onClick={() => saveVerse(true)}>
                    Highlight
                  </button>
                  <button
                    className="outline"
                    onClick={async () => {
                      const text = `${bible[selected[0]].chapters[selected[1]][selected[2]]} — ${bible[selected[0]].name} ${selected[1] + 1}:${selected[2] + 1} ${translation.code}\n${translation.credit}${translation.license ? " https://creativecommons.org/licenses/by-sa/4.0/" : ""}`;
                      try {
                        if (navigator.share) await navigator.share({ text });
                        else {
                          await navigator.clipboard.writeText(text);
                          setNotice("Verse copied");
                        }
                      } catch {
                        setNotice(
                          "Sharing unavailable or cancelled. You can select and copy the verse.",
                        );
                      }
                    }}
                  >
                    <Share2 size={16} /> Share
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
