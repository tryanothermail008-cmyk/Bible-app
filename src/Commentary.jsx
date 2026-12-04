import { loadReadingPositions, saveReadingPosition } from "./reading-positions";
import React, { useState, useEffect, useRef } from "react";
import { fold } from "./hymns";
export const commentary = [
  {
    title: "Creation and human responsibility",
    reference: "Genesis 1:1–2:3",
    b: 0,
    c: 0,
    text: "The repeated pattern of creation, naming and blessing presents the world as ordered and good. Humanity receives both dignity as God’s image and responsibility within creation. The seventh day brings the sequence to rest. Christians differ over how the days relate to scientific chronology; this passage should not be reduced to that debate alone.",
    question:
      "What responsibilities follow from treating another person as bearing God’s image?",
  },
  {
    title: "A shepherd in the valley",
    reference: "Psalm 23",
    b: 18,
    c: 22,
    text: "The poem moves from pasture and water to a dangerous valley and then a welcoming table. Its confidence does not depend on danger disappearing: the shepherd’s presence remains central. The shift from speaking about God to addressing God directly makes the valley section especially personal. This is poetry of trust, not a guarantee of an easy life.",
    question:
      "Which image helps you pray honestly about a difficult situation?",
  },
  {
    title: "The neighbour who showed mercy",
    reference: "Luke 10:25–37",
    b: 41,
    c: 9,
    text: "Jesus answers a question about inheriting life and loving one’s neighbour with a story. The wounded traveller receives practical care from a Samaritan, an unexpected example for the audience. The closing question directs attention toward becoming a neighbour through mercy rather than defining whom one may exclude.",
    question:
      "What specific act of care could you offer someone outside your usual circle?",
  },
  {
    title: "Grace and a life of good works",
    reference: "Ephesians 2:1–10",
    b: 48,
    c: 1,
    text: "The movement from death to life highlights God’s mercy rather than human achievement. Verses 8–9 exclude boasting about salvation as something earned. Verse 10 then gives good works a positive place as the purpose of a renewed life, not its purchase price. Read both parts together rather than using one to cancel the other.",
    question:
      "How can gratitude, rather than earning approval, shape a good action today?",
  },
  {
    title: "Prayer and the practice of peace",
    reference: "Philippians 4:4–9",
    b: 49,
    c: 3,
    text: "Paul links prayer, thanksgiving, attention and practice. The promise of God’s peace is not a claim that every problem will immediately disappear. The passage invites a way of bringing concerns to God and attending to what is true and worthy. It should not be used to shame someone experiencing anxiety or to replace appropriate professional support.",
    question:
      "What concern can you bring to God, and what constructive step can you take?",
  },
  {
    title: "Love expressed in community",
    reference: "1 Corinthians 13",
    b: 45,
    c: 12,
    text: "This chapter sits between discussions of spiritual gifts. Its description of love therefore addresses community life, not only marriage. Gifts and impressive actions do not replace patient, truthful care for others. The contrast between partial knowledge now and fuller knowledge later encourages humility about one’s understanding.",
    question:
      "Which description of love challenges how you use your abilities with others?",
  },
];
export default function Commentary({ onRead }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null),
    [last, setLast] = useState(() => loadReadingPositions().commentary),
    [notice, setNotice] = useState("");
  const heading = useRef(null),
    previous = useRef(null);
  useEffect(() => {
    if (selected) heading.current?.focus();
    else if (previous.current)
      document.getElementById(previous.current)?.focus();
  }, [selected]);
  function choose(note, id) {
    previous.current = id;
    setSelected(note);
    setLast(note.reference);
    try {
      saveReadingPosition("commentary", note.reference);
    } catch {
      setNotice("Reading position could not be saved.");
    }
  }
  if (selected)
    return (
      <article className="commentary-reader">
        <button className="outline" onClick={() => setSelected(null)}>
          ← Back to commentary
        </button>
        <h2 ref={heading} tabIndex={-1}>
          {selected.title}
        </h2>
        <strong>{selected.reference}</strong>
        <p className="small-print">
          AI-assisted editorial commentary—not Scripture or a named scholar’s
          work.
        </p>
        <p className="personal-text">{selected.text}</p>
        <p>
          <strong>Reflect:</strong> {selected.question}
        </p>
        <button
          className="primary"
          onClick={() => onRead(selected.b, selected.c, "asv")}
        >
          Read passage: {selected.reference}
        </button>
        {notice && <p role="status">{notice}</p>}
      </article>
    );
  const matches = commentary.filter((n) =>
    fold([n.title, n.reference, n.text].join(" ")).includes(fold(query).trim()),
  );
  return (
    <section>
      <h2>Bible commentary</h2>
      <p>Public introductory study notes · no account or import needed.</p>
      <p className="small-print">
        AI-assisted editorial notes prepared for Abide, not Scripture or a named
        scholar’s published commentary. This is a six-passage starter, not a
        whole-Bible commentary. Read the passage in context and compare
        interpretations with trusted teachers.
      </p>
      <label htmlFor="commentary-search">Search commentary</label>
      <input
        id="commentary-search"
        type="search"
        maxLength={200}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Passage, title or topic"
      />
      <p role="status">{matches.length} commentary notes found</p>
      {commentary.some((n) => n.reference === last) && (
        <button
          id="commentary-resume"
          className="outline"
          onClick={() =>
            choose(
              commentary.find((n) => n.reference === last),
              "commentary-resume",
            )
          }
        >
          Continue commentary: {last}
        </button>
      )}
      <div className="hymn-list">
        {matches.map((n) => (
          <button
            id={`commentary-${n.b}-${n.c}`}
            className="outline"
            key={n.reference}
            onClick={() => choose(n, `commentary-${n.b}-${n.c}`)}
          >
            {n.title}
            <small>{n.reference}</small>
          </button>
        ))}
      </div>
      {!matches.length && (
        <p>No notes match. Try “grace”, “love” or “Psalm”.</p>
      )}
      <p className="small-print">
        These notes are available offline after app preparation. Reading
        commentary does not mark a chapter complete in your journey.
      </p>
    </section>
  );
}
