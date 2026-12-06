import React, { useEffect, useState } from "react";
import { emptyStudy, studyFields, studyMarkdown } from "./sermon";
import { clock, downloadBlob } from "./message-store";
export default function SermonStudy({ message, player, save, onDirty }) {
  const [study, setStudy] = useState(message.study || emptyStudy());
  const [label, setLabel] = useState(""),
    [at, setAt] = useState("0"),
    [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    onDirty(dirty);
    return () => onDirty(false);
  }, [dirty]);
  useEffect(() => {
    const warn = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "Unsaved study notes";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function change(next) {
    setStudy(next);
    setDirty(true);
    setNotice("");
  }
  function bookmark(e) {
    e.preventDefault();
    const seconds = Number(at);
    if (
      !at.trim() ||
      !Number.isFinite(seconds) ||
      seconds < 0 ||
      seconds > message.duration
    ) {
      setNotice("Choose a time within this recording.");
      return;
    }
    if (study.bookmarks.length >= 500) {
      setNotice("Maximum 500 bookmarks per message.");
      return;
    }
    change({
      ...study,
      bookmarks: [
        ...study.bookmarks,
        {
          id: crypto.randomUUID(),
          at: seconds,
          label: label.trim() || "Bookmark",
        },
      ].sort((a, b) => a.at - b.at),
    });
    setLabel("");
  }
  function seek(seconds) {
    const audio = player.current;
    if (!audio) {
      setNotice("Load audio first, then choose the timestamp again.");
      return;
    }
    try {
      audio.currentTime = seconds;
      setNotice(`Moved to ${clock(seconds)}. Press play to listen.`);
    } catch {
      setNotice(
        "This browser cannot seek in this audio yet. Wait for it to load.",
      );
    }
  }
  return (
    <section className="sermon-study" aria-label="Sermon study workspace">
      <h3>Study this message</h3>
      <p className="small-print">
        Your own notes, separate from the original speech and editable
        transcript. No AI summary is generated. Verify Scripture references
        against the Bible.
      </p>
      {studyFields.map((field) => (
        <div key={field}>
          <label htmlFor={`study-${field}`}>
            {
              {
                summary: "Personal summary",
                scriptures: "Scripture references to verify",
                takeaways: "Key takeaways",
                actions: "Action steps",
              }[field]
            }
          </label>
          <textarea
            id={`study-${field}`}
            maxLength={30000}
            value={study[field]}
            onChange={(e) => change({ ...study, [field]: e.target.value })}
          />
        </div>
      ))}
      <h4>Timestamped bookmarks</h4>
      <form onSubmit={bookmark} className="bookmark-form">
        <label>
          Bookmark time (seconds)
          <input
            type="number"
            min="0"
            max={message.duration}
            step="0.1"
            value={at}
            onChange={(e) => setAt(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="outline"
          onClick={() => {
            if (player.current)
              setAt(
                String(
                  Math.min(
                    message.duration,
                    Math.max(0, player.current.currentTime),
                  ).toFixed(1),
                ),
              );
            else setNotice("Load audio first to use its current position.");
          }}
        >
          Use playback position
        </button>
        <label>
          Bookmark label
          <input
            maxLength={200}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </label>
        <button className="outline" type="submit">
          Add bookmark
        </button>
      </form>
      <ul className="sermon-bookmarks">
        {study.bookmarks.map((b) => (
          <li key={b.id}>
            <button
              className="outline"
              onClick={() => seek(b.at)}
              aria-label={`Jump to ${clock(b.at)}: ${b.label}`}
            >
              {clock(b.at)}
            </button>
            <span>{b.label}</span>
            <button
              className="outline"
              onClick={() =>
                change({
                  ...study,
                  bookmarks: study.bookmarks.filter((x) => x.id !== b.id),
                })
              }
              aria-label={`Remove bookmark ${b.label}`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="document-tools">
        <button
          className="primary"
          disabled={busy || !dirty}
          onClick={async () => {
            setBusy(true);
            try {
              await save(study);
              setDirty(false);
              setNotice("Study notes saved on this device.");
            } catch {
              setNotice("Save failed. Export your study notes before leaving.");
            } finally {
              setBusy(false);
            }
          }}
        >
          Save study notes
        </button>
        <button
          className="outline"
          onClick={() =>
            downloadBlob(
              new Blob([studyMarkdown(message, study, clock)], {
                type: "text/markdown;charset=utf-8",
              }),
              `abide-${message.id}-study.md`,
            )
          }
        >
          Export study notes
        </button>
        {dirty && <span>Unsaved study notes</span>}
      </div>
      <p role="status">{notice}</p>
      {!!message.segments.length && (
        <details>
          <summary>
            Original recognized phrases (approximate timestamps)
          </summary>
          <p className="small-print">
            Recognition may contain errors. These source phrases are not changed
            by transcript or study edits.
          </p>
          {message.segments.map((s, i) => (
            <p key={i}>
              <button className="outline" onClick={() => seek(s.at)}>
                {clock(s.at)}
              </button>{" "}
              {s.text}
            </p>
          ))}
        </details>
      )}
    </section>
  );
}
