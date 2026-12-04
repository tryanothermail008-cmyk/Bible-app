import React, { useState, useEffect, useRef } from "react";
import { parseReference } from "./references.js";
import { getTranslation, translations, verseText } from "./translations.js";
export function PassageJump({ bible, onJump }) {
  const [input, setInput] = useState(""),
    [error, setError] = useState("");
  return (
    <form
      className="passage-jump"
      onSubmit={(e) => {
        e.preventDefault();
        try {
          onJump(parseReference(input, bible));
          setError("");
        } catch (e) {
          setError(e.message);
        }
      }}
    >
      <label htmlFor="passage-input">Go to a passage</label>
      <div className="row">
        <input
          id="passage-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Jn 3:16–18 or John 3:16–4:2"
        />
        <button className="primary">Go</button>
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
export function CompareReader({ library, primary, b, c }) {
  const [other, setOther] = useState(primary === "oycb" ? "kjv" : "oycb");
  const second =
    other === primary ? (primary === "oycb" ? "kjv" : "oycb") : other;
  const left = library[primary][b],
    right = library[second][b],
    a = left.chapters[c],
    z = right.chapters[c];
  return (
    <section className="compare-reader">
      <label>
        Compare {getTranslation(primary).code} with{" "}
        <select
          aria-label="Compare translation"
          value={second}
          onChange={(e) => setOther(e.target.value)}
        >
          {translations
            .filter((t) => t.available && t.id !== primary)
            .map((t) => (
              <option value={t.id} key={t.id}>
                {t.name}
              </option>
            ))}
        </select>
      </label>
      <p className="small-print">
        Matched by verse number, not guaranteed word-for-word equivalence.
        Numbering and omissions can differ between editions.
      </p>
      <div className="compare-head">
        <strong>
          {left.name} {c + 1} · {getTranslation(primary).code}
        </strong>
        <strong>
          {right.name} {c + 1} · {getTranslation(second).code}
        </strong>
      </div>
      {Array.from({ length: Math.max(a.length, z.length) }, (_, v) => (
        <div className="compare-row" key={v}>
          {[
            [primary, a],
            [second, z],
          ].map(([id, verses]) => (
            <p key={id} lang={getTranslation(id).speech}>
              <span className="compare-mobile-label">
                {getTranslation(id).code}{" "}
              </span>
              <sup>{v + 1}</sup>
              {verseText(verses[v])}
            </p>
          ))}
        </div>
      ))}
      <small>
        {getTranslation(primary).credit}
        <br />
        {getTranslation(second).credit}
        {[primary, second].includes("oycb") && (
          <>
            {" "}
            <a href="/licenses/oycb.txt">Yoruba source & license</a>
          </>
        )}
      </small>
    </section>
  );
}
export function ReadAloud({ chapter, language, onVerse, identity }) {
  const [state, setState] = useState("idle"),
    [rate, setRate] = useState(0.85),
    [sleep, setSleep] = useState(0),
    [error, setError] = useState("");
  const run = useRef(0),
    current = useRef(0),
    rateRef = useRef(rate),
    timer = useRef(null),
    generation = useRef(0);
  rateRef.current = rate;
  function stop() {
    run.current = 0;
    generation.current++;
    window.speechSynthesis?.cancel();
    clearTimeout(timer.current);
    setState("idle");
    onVerse(null);
  }
  useEffect(() => {
    stop();
    return () => {
      run.current = 0;
      generation.current++;
      window.speechSynthesis?.cancel();
      clearTimeout(timer.current);
    };
  }, [identity]);
  function speak(i) {
    if (!run.current) return;
    if (i >= chapter.length) {
      stop();
      return;
    }
    if (!chapter[i]) {
      speak(i + 1);
      return;
    }
    current.current = i;
    onVerse(i);
    const token = generation.current;
    const speech = new SpeechSynthesisUtterance(chapter[i]);
    speech.lang = language;
    speech.rate = rateRef.current;
    const voice = window.speechSynthesis
      .getVoices()
      .find(
        (v) =>
          v.lang.toLowerCase().startsWith(language) &&
          (navigator.onLine || v.localService),
      );
    if ((language === "yo" || !navigator.onLine) && !voice) {
      setError(
        "No compatible local voice is available. Install a voice for this language.",
      );
      stop();
      return;
    }
    if (voice) speech.voice = voice;
    speech.onend = () => {
      if (token === generation.current && run.current) speak(i + 1);
    };
    speech.onerror = () => {
      if (token === generation.current) {
        setError("Read-aloud was interrupted or is unavailable.");
        stop();
      }
    };
    window.speechSynthesis.speak(speech);
  }
  function play() {
    setError("");
    if (!window.speechSynthesis) {
      setError("Read-aloud is not supported here.");
      return;
    }
    if (state === "paused") {
      window.speechSynthesis.resume();
      setState("playing");
      return;
    }
    stop();
    run.current = 1;
    setState("playing");
    if (sleep) timer.current = setTimeout(stop, sleep * 60000);
    speak(0);
  }
  return (
    <section className="listening-tools">
      <div className="document-tools">
        <button
          className="outline"
          onClick={play}
          disabled={state === "playing"}
        >
          {state === "paused" ? "Resume reading" : "Listen to chapter"}
        </button>
        <button
          className="outline"
          disabled={state !== "playing"}
          onClick={() => {
            window.speechSynthesis.pause();
            setState("paused");
          }}
        >
          Pause reading
        </button>
        <button className="outline" disabled={state === "idle"} onClick={stop}>
          Stop reading
        </button>
        <label>
          Speed{" "}
          <select
            aria-label="Reading speed"
            value={rate}
            onChange={(e) => setRate(+e.target.value)}
          >
            {[0.65, 0.85, 1, 1.25, 1.5].map((v) => (
              <option key={v} value={v}>
                {v}×
              </option>
            ))}
          </select>
        </label>
        <label>
          Sleep timer{" "}
          <select
            aria-label="Reading sleep timer"
            disabled={state !== "idle"}
            value={sleep}
            onChange={(e) => setSleep(+e.target.value)}
          >
            <option value={0}>Off</option>
            <option value={5}>5 minutes</option>
            <option value={15}>15 minutes</option>
            <option value={30}>30 minutes</option>
          </select>
        </label>
      </div>
      <p className="small-print">
        Device voice · speed changes apply from the next verse · sleep timer
        includes paused time. Playback stops at the end of this chapter.
      </p>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
