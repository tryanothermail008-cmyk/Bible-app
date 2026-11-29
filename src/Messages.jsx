import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  Mic,
  Square,
  Pause,
  Play,
  Download,
  FileText,
  Trash2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import {
  listMessages,
  saveMessage,
  saveChunk,
  readChunk,
  deleteMessage,
  clock,
  formatTranscript,
  downloadBlob,
} from "./message-store";
import { findMessages } from "./message-search";
import SermonStudy from "./SermonStudy";
import { useConnectivity } from "./offline";
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
export default function Messages({ visible, onRecordingChange }) {
  const online = useConnectivity();
  const [messageQuery, setMessageQuery] = useState(""),
    [messageFilter, setMessageFilter] = useState("all"),
    [messageOrder, setMessageOrder] = useState("newest");
  const [messages, setMessages] = useState([]),
    [selected, setSelected] = useState(null),
    [title, setTitle] = useState(""),
    [speaker, setSpeaker] = useState(""),
    [language, setLanguage] = useState("en-NG"),
    [consent, setConsent] = useState(false),
    [transcribe, setTranscribe] = useState(false),
    [status, setStatus] = useState("idle"),
    [elapsed, setElapsed] = useState(0),
    [notice, setNotice] = useState(""),
    [speechNotice, setSpeechNotice] = useState(""),
    [interim, setInterim] = useState(""),
    [draft, setDraft] = useState(""),
    [dirty, setDirty] = useState(false),
    [audio, setAudio] = useState(""),
    [busy, setBusy] = useState(false),
    [storage, setStorage] = useState(null),
    [liveSegments, setLiveSegments] = useState([]);
  const matchingMessages = useMemo(
    () => findMessages(messages, messageQuery, messageFilter, messageOrder),
    [messages, messageQuery, messageFilter, messageOrder],
  );
  const player = useRef(null),
    studyDirty = useRef(false);
  const recorder = useRef(null),
    stream = useRef(null),
    recognition = useRef(null),
    meta = useRef(null),
    queue = useRef(Promise.resolve()),
    started = useRef(0),
    accumulated = useRef(0),
    recording = useRef(false),
    paused = useRef(false),
    wake = useRef(null),
    recognitionEnabled = useRef(false),
    retry = useRef(null),
    failed = useRef(false),
    audioRef = useRef("");
  const active = ["starting", "recording", "paused", "stopping"].includes(
    status,
  );
  useEffect(() => {
    onRecordingChange?.(active);
  }, [active, onRecordingChange]);
  async function refresh() {
    try {
      setMessages(await listMessages());
      if (navigator.storage?.estimate)
        setStorage(await navigator.storage.estimate());
    } catch {
      setNotice(
        "Message storage is unavailable. Allow browser storage before recording.",
      );
    }
  }
  function duration() {
    return (
      accumulated.current +
      (recording.current && !paused.current
        ? (performance.now() - started.current) / 1000
        : 0)
    );
  }
  function stopRecognition() {
    recognitionEnabled.current = false;
    clearTimeout(retry.current);
    setInterim("");
    const sr = recognition.current;
    if (!sr) return Promise.resolve();
    return new Promise((resolve) => {
      const timeout = setTimeout(resolve, 2000);
      const previous = sr.onend;
      sr.onend = (...args) => {
        previous?.(...args);
        clearTimeout(timeout);
        resolve();
      };
      try {
        sr.stop();
      } catch {
        clearTimeout(timeout);
        resolve();
      }
    });
  }
  function releaseWake() {
    wake.current?.release().catch(() => {});
    wake.current = null;
  }
  async function getWake() {
    try {
      if (navigator.wakeLock)
        wake.current = await navigator.wakeLock.request("screen");
    } catch {
      setSpeechNotice(
        "Keep the screen on: a screen wake lock could not be acquired.",
      );
    }
  }
  function enqueue(job) {
    queue.current = queue.current.then(job).catch(() => {
      failed.current = true;
      setNotice(
        "Storage write failed. Recording has been stopped to protect saved audio. Export the saved portion and free space before trying again.",
      );
      if (recorder.current?.state !== "inactive") recorder.current?.stop();
    });
    return queue.current;
  }
  useEffect(() => {
    refresh();
    const unload = (e) => {
      if (recording.current) {
        e.preventDefault();
        e.returnValue = "Recording is active.";
      }
    };
    const visibility = () => {
      if (recording.current) {
        if (document.visibilityState === "visible") getWake();
        else
          setSpeechNotice(
            "The app left the foreground. Mobile browsers may interrupt audio or transcription. Return here and check the recording.",
          );
      }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("visibilitychange", visibility);
      stopRecognition();
      stream.current?.getTracks().forEach((t) => t.stop());
      releaseWake();
      if (audioRef.current) URL.revokeObjectURL(audioRef.current);
    };
  }, []);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      setElapsed(duration());
    }, 500);
    return () => clearInterval(timer);
  }, [active]);
  useEffect(() => {
    if (!active && !dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "Unsaved work";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [active, dirty]);
  useEffect(() => {
    if (!online) {
      setTranscribe(false);
      stopRecognition();
      if (recording.current)
        setSpeechNotice(
          "Connection lost. Live transcription stopped; audio recording continues locally. Review the saved audio for missing words.",
        );
    }
  }, [online]);
  function startRecognition() {
    if (!navigator.onLine) return;
    if (!SpeechRecognition || !recognitionEnabled.current || paused.current)
      return;
    const sr = new SpeechRecognition();
    recognition.current = sr;
    const sessionId = meta.current.id;
    sr.lang = language;
    sr.continuous = true;
    sr.interimResults = true;
    sr.onresult = (event) => {
      if (meta.current?.id !== sessionId) return;
      let pending = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript.trim();
        if (event.results[i].isFinal && text) {
          meta.current.segments.push({ at: duration(), text });
          setLiveSegments([...meta.current.segments]);
          enqueue(() => saveMessage({ ...meta.current, duration: duration() }));
        } else pending += text + " ";
      }
      setInterim(pending);
    };
    sr.onerror = (e) => {
      setSpeechNotice(
        `Live transcription: ${e.error}. Audio recording is separate and can continue. Review for missing words.`,
      );
      if (
        [
          "not-allowed",
          "service-not-allowed",
          "audio-capture",
          "language-not-supported",
        ].includes(e.error)
      )
        recognitionEnabled.current = false;
    };
    sr.onend = () => {
      setInterim("");
      if (
        recognition.current === sr &&
        recognitionEnabled.current &&
        recording.current &&
        !paused.current
      )
        retry.current = setTimeout(startRecognition, 1500);
    };
    try {
      sr.start();
      setSpeechNotice(
        "Live transcript is a draft. Recognition restarts may leave gaps; retain the audio.",
      );
    } catch {
      setSpeechNotice(
        "Live transcription could not start. Audio will still be recorded.",
      );
    }
  }
  async function start() {
    if (
      (dirty || studyDirty.current) &&
      !confirm(
        "Discard unsaved transcript or study edits and start a new recording?",
      )
    )
      return;
    if (!consent) {
      setNotice("Confirm that you have permission to record.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setNotice(
        "Microphone recording needs a supported browser and HTTPS. Open this app directly in Safari or Chrome.",
      );
      return;
    }
    setStatus("starting");
    setNotice("");
    setSpeechNotice("");
    failed.current = false;
    setLiveSegments([]);
    try {
      await listMessages();
      const estimate = await navigator.storage?.estimate?.();
      if (estimate && estimate.quota - estimate.usage < 20 * 1024 * 1024)
        throw new Error(
          "Less than 20 MB of browser storage remains. Export and remove old messages before recording.",
        );
      const media = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: false,
      });
      stream.current = media;
      const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find(
        (t) => MediaRecorder.isTypeSupported(t),
      );
      const rec = new MediaRecorder(
        media,
        mime
          ? { mimeType: mime, audioBitsPerSecond: 64000 }
          : { audioBitsPerSecond: 64000 },
      );
      recorder.current = rec;
      const message = {
        id: crypto.randomUUID(),
        created: Date.now(),
        title: title.trim() || "Untitled message",
        speaker: speaker.trim(),
        language,
        mime: rec.mimeType,
        segments: [],
        duration: 0,
        chunks: 0,
        bytes: 0,
        status: "recording",
      };
      meta.current = message;
      await saveMessage(message);
      setSelected(null);
      setDirty(false);
      setDraft("");
      accumulated.current = 0;
      started.current = performance.now();
      paused.current = false;
      recording.current = true;
      setElapsed(0);
      rec.ondataavailable = (event) => {
        if (!event.data.size) return;
        enqueue(async () => {
          const m = meta.current;
          const next = {
            ...m,
            duration: duration(),
            chunks: m.chunks + 1,
            bytes: m.bytes + event.data.size,
          };
          await saveChunk(next, event.data, m.chunks);
          m.chunks = next.chunks;
          m.bytes = next.bytes;
        });
      };
      rec.onerror = () => {
        setNotice(
          "The microphone or recorder was interrupted. Check the saved audio before relying on this message.",
        );
        failed.current = true;
        if (rec.state !== "inactive") rec.stop();
      };
      rec.onstop = async () => {
        const finalDuration = duration();
        recording.current = false;
        accumulated.current = finalDuration;
        const speechFinished = stopRecognition();
        media.getTracks().forEach((t) => t.stop());
        releaseWake();
        setStatus("stopping");
        await speechFinished;
        enqueue(async () => {
          meta.current.duration = finalDuration;
          meta.current.status = failed.current ? "interrupted" : "saved";
          await saveMessage(meta.current);
        }).then(async () => {
          setStatus("idle");
          setElapsed(finalDuration);
          setSelected({ ...meta.current });
          setDraft(formatTranscript(meta.current));
          await refresh();
        });
      };
      media.getAudioTracks()[0].onended = () => {
        if (rec.state !== "inactive") {
          failed.current = true;
          setNotice(
            "Microphone disconnected. Recording stopped; check your saved audio.",
          );
          rec.stop();
        }
      };
      rec.start(10000);
      setStatus("recording");
      recognitionEnabled.current = transcribe && navigator.onLine;
      getWake();
      navigator.storage?.persist?.().catch(() => {});
      if (recognitionEnabled.current) startRecognition();
      else
        setSpeechNotice(
          "Audio only. Enable live transcription before your next recording, or paste/edit a transcript after saving.",
        );
    } catch (e) {
      stream.current?.getTracks().forEach((t) => t.stop());
      recording.current = false;
      setStatus("idle");
      setNotice(
        e.name === "NotAllowedError"
          ? "Microphone permission was denied. Allow microphone access in browser settings and try again."
          : e.message || "Unable to start recording.",
      );
    }
  }
  function pause() {
    if (status === "recording") {
      accumulated.current = duration();
      setElapsed(accumulated.current);
      paused.current = true;
      recorder.current.pause();
      clearTimeout(retry.current);
      try {
        recognition.current?.stop();
      } catch {}
      setStatus("paused");
    } else if (status === "paused") {
      started.current = performance.now();
      paused.current = false;
      recorder.current.resume();
      setStatus("recording");
      if (recognitionEnabled.current) startRecognition();
    }
  }
  function stop() {
    if (recorder.current && recorder.current.state !== "inactive") {
      setStatus("stopping");
      recorder.current.stop();
    }
  }
  async function select(message) {
    if (
      (dirty || studyDirty.current) &&
      !confirm("Discard unsaved transcript or study edits?")
    )
      return;
    setSelected(message);
    setDraft(message.document || formatTranscript(message));
    setDirty(false);
    if (audioRef.current) URL.revokeObjectURL(audioRef.current);
    audioRef.current = "";
    setAudio("");
  }
  async function saveDraft() {
    try {
      const next = { ...selected, document: draft };
      await saveMessage(next);
      setSelected(next);
      setDirty(false);
      setNotice("Formatted transcript saved on this device.");
      refresh();
    } catch {
      setNotice(
        "Transcript could not be saved. Download it now to avoid losing your edits.",
      );
    }
  }
  async function loadAudio(message, download = false) {
    setBusy(true);
    setNotice("");
    try {
      const filename = `abide-${message.id}.${message.mime.includes("mp4") ? "m4a" : "webm"}`;
      if (download && window.showSaveFilePicker) {
        const handle = await window.showSaveFilePicker({
          suggestedName: filename,
        });
        const out = await handle.createWritable();
        try {
          for (let i = 0; i < message.chunks; i++) {
            const chunk = await readChunk(message.id, i);
            if (!chunk) throw Error("A saved audio chunk is missing.");
            await out.write(chunk);
          }
          await out.close();
        } catch (e) {
          await out.abort();
          throw e;
        }
      } else {
        if (message.bytes > 250 * 1024 * 1024)
          throw Error(
            "This recording is too large for safe in-memory export or playback. Use Download audio in a desktop Chromium browser with file-system access.",
          );
        const blobs = [];
        for (let i = 0; i < message.chunks; i++) {
          const chunk = await readChunk(message.id, i);
          if (!chunk) throw Error("A saved audio chunk is missing.");
          blobs.push(chunk);
        }
        const blob = new Blob(blobs, { type: message.mime });
        if (download) downloadBlob(blob, filename);
        else {
          if (audioRef.current) URL.revokeObjectURL(audioRef.current);
          audioRef.current = URL.createObjectURL(blob);
          setAudio(audioRef.current);
        }
      }
    } catch (e) {
      setNotice(e.name === "AbortError" ? "Download cancelled." : e.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove(message) {
    if (
      !confirm(
        `Delete “${message.title}”, its audio and transcript from this device? This cannot be undone.`,
      )
    )
      return;
    try {
      await deleteMessage(message.id);
      if (selected?.id === message.id) {
        setSelected(null);
        setDirty(false);
        if (audioRef.current) URL.revokeObjectURL(audioRef.current);
        setAudio("");
      }
      refresh();
    } catch {
      setNotice("Deletion failed. Please try again.");
    }
  }
  return (
    <section className="messages-page" hidden={!visible}>
      <div className="eyebrow">LISTEN CLOSELY. KEEP WHAT MATTERS.</div>
      <h1>Messages worth returning to.</h1>
      <p className="intro">
        Record a sermon, teaching, or personal reflection. Keep the audio and
        make the words your own.
      </p>
      <div className="recording-guidance">
        <ShieldCheck size={22} />
        <div>
          <strong>No app-imposed recording time cap.</strong>
          <p>
            Audio is saved to this device about every 10 seconds. Keep this app
            open and the screen on. Storage, power, browser crashes, or mobile
            screen locking can interrupt recording. Export important messages.
          </p>
        </div>
      </div>
      {notice && (
        <p className="message-alert" role="status">
          <AlertCircle size={18} />
          {notice}
        </p>
      )}
      <div className="message-layout">
        <div>
          <section className="recorder-panel">
            <div className="row">
              <h2>Record a message</h2>
              <span
                className={
                  "recording-state " + (status === "recording" ? "is-live" : "")
                }
              >
                {status === "recording" ? "● RECORDING" : status.toUpperCase()}
              </span>
            </div>
            <label>
              Message title
              <input
                value={title}
                disabled={active}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Sunday message"
                maxLength={200}
              />
            </label>
            <label>
              Speaker (optional)
              <input
                value={speaker}
                disabled={active}
                onChange={(e) => setSpeaker(e.target.value)}
                placeholder="Speaker’s name"
                maxLength={150}
              />
            </label>
            <label>
              Transcription language
              <select
                value={language}
                disabled={active}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en-NG">English (Nigeria)</option>
                <option value="en-GB">English (UK)</option>
                <option value="en-US">English (US)</option>
                <option value="fr-FR">French</option>
                <option value="es-ES">Spanish</option>
              </select>
            </label>
            <label className="check-label">
              <input
                type="checkbox"
                checked={consent}
                disabled={active}
                onChange={(e) => setConsent(e.target.checked)}
              />
              I have permission from the speaker and anyone else being recorded.
            </label>
            <label className="check-label">
              <input
                type="checkbox"
                checked={transcribe}
                disabled={active || !SpeechRecognition || !online}
                onChange={(e) => setTranscribe(e.target.checked)}
              />
              Enable live transcription
            </label>
            <p className="small-print">
              {SpeechRecognition
                ? "Opting in may send speech to your browser vendor’s speech service. Internet may be required. Recognition accuracy and availability vary by language and browser."
                : "Live speech recognition is not supported in this browser. Audio recording still works; you can paste and format a transcript after saving. Try Chrome for supported live recognition."}{" "}
              Saved audio is not uploaded by Abide. Automatic transcription of
              existing recordings is not connected.
            </p>
            {!online && (
              <p className="message-alert" role="status">
                Offline mode: audio recording is available. Automatic live
                transcription is disabled; you can edit or paste a transcript
                later.
              </p>
            )}
            <div className="recording-clock" aria-label="Recording duration">
              {clock(elapsed)}
            </div>
            <div className="recording-controls">
              {!active ? (
                <button className="primary" disabled={!consent} onClick={start}>
                  <Mic size={18} /> Start recording
                </button>
              ) : (
                <>
                  <button
                    className="outline"
                    disabled={!["recording", "paused"].includes(status)}
                    onClick={pause}
                  >
                    {status === "paused" ? (
                      <Play size={18} />
                    ) : (
                      <Pause size={18} />
                    )}{" "}
                    {status === "paused" ? "Resume" : "Pause"}
                  </button>
                  <button
                    className="record-stop"
                    onClick={stop}
                    disabled={status === "starting" || status === "stopping"}
                  >
                    <Square size={16} /> Stop & save
                  </button>
                </>
              )}
            </div>
            {speechNotice && (
              <p className="small-print" role="status">
                {speechNotice}
              </p>
            )}
            {storage && (
              <p className="small-print">
                Browser storage: {(storage.usage / 1048576).toFixed(1)} MB used
                of approximately {(storage.quota / 1073741824).toFixed(1)} GB.
                This quota is shared with other app data and may change.
              </p>
            )}
          </section>
          <section className="message-library">
            <h2>
              Your recordings <small>{messages.length}</small>
            </h2>
            <div className="message-search-tools">
              <label htmlFor="message-search">Search saved messages</label>
              <input
                id="message-search"
                type="search"
                maxLength={300}
                value={messageQuery}
                onChange={(e) => setMessageQuery(e.target.value)}
                placeholder="Title, speaker, transcript or study notes"
              />
              <label htmlFor="message-filter">Show messages</label>
              <select
                id="message-filter"
                value={messageFilter}
                onChange={(e) => setMessageFilter(e.target.value)}
              >
                <option value="all">All messages</option>
                <option value="audio">With saved audio</option>
                <option value="study">With study notes</option>
                <option value="interrupted">Interrupted recordings</option>
              </select>
              <label htmlFor="message-order">Sort messages</label>
              <select
                id="message-order"
                value={messageOrder}
                onChange={(e) => setMessageOrder(e.target.value)}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="title">Title A–Z</option>
                <option value="longest">Longest first</option>
              </select>
              <p className="small-print" role="status">
                {matchingMessages.length} of {messages.length} messages ·
                searches saved text on this device
              </p>
              {(messageQuery || messageFilter !== "all") && (
                <button
                  className="outline"
                  onClick={() => {
                    setMessageQuery("");
                    setMessageFilter("all");
                  }}
                >
                  Clear message filters
                </button>
              )}
            </div>
            {!messages.length ? (
              <p className="small-print">
                Saved messages will appear here. No account needed.
              </p>
            ) : !matchingMessages.length ? (
              <p>
                No saved messages match. Try fewer words or clear the filters.
                Audio itself is not searched.
              </p>
            ) : (
              matchingMessages.map((m) => (
                <article
                  key={m.id}
                  className={
                    "recording-item " +
                    (selected?.id === m.id ? "selected" : "")
                  }
                >
                  <button disabled={active || busy} onClick={() => select(m)}>
                    <FileText size={19} />
                    <div>
                      <strong>{m.title}</strong>
                      <small>
                        {new Date(m.created).toLocaleDateString()} ·{" "}
                        {clock(m.duration)} · {(m.bytes / 1048576).toFixed(1)}{" "}
                        MB
                      </small>
                      {m.status !== "saved" && (
                        <small>
                          Interrupted session — saved chunks recovered; final
                          seconds may be missing.
                        </small>
                      )}
                    </div>
                  </button>
                  <button
                    aria-label={"Delete " + m.title}
                    disabled={active || busy}
                    onClick={() => remove(m)}
                  >
                    <Trash2 size={16} />
                  </button>
                </article>
              ))
            )}
          </section>
        </div>
        <section className="transcript-panel">
          <div className="row">
            <h2>{active ? "Live transcript" : "Your message, in words"}</h2>
            <FileText size={20} />
          </div>
          {active ? (
            <>
              <p className="small-print">
                Final phrases are saved as they arrive. Faint text is
                provisional and not yet saved.
              </p>
              <div className="live-transcript" aria-live="off">
                {liveSegments.length === 0 && !interim && (
                  <p>
                    {transcribe
                      ? "Waiting for recognized speech…"
                      : "Audio-only recording in progress."}
                  </p>
                )}
                {liveSegments.map((s, i) => (
                  <p key={i}>
                    <time>{clock(s.at)}</time>
                    {s.text}
                  </p>
                ))}
                {interim && <p className="interim">{interim}</p>}
              </div>
            </>
          ) : selected ? (
            <>
              <h3>{selected.title}</h3>
              <p className="small-print">
                {selected.segments.length} recognized phrases ·{" "}
                {clock(selected.duration)} ·{" "}
                {selected.speaker || "Speaker not specified"}
              </p>
              {!selected.segments.length && (
                <p className="message-alert">
                  No speech transcript was captured. The saved audio has not
                  been transcribed. Paste your transcript below or retain the
                  recording for a transcription service.
                </p>
              )}
              <div className="document-tools">
                <button
                  className="outline"
                  disabled={busy || !selected.chunks}
                  onClick={() => loadAudio(selected)}
                >
                  <Play size={16} /> Load audio
                </button>
                <button
                  className="outline"
                  disabled={busy || !selected.chunks}
                  onClick={() => loadAudio(selected, true)}
                >
                  <Download size={16} /> Download audio
                </button>
              </div>
              {audio && <audio ref={player} controls src={audio} />}
              <SermonStudy
                key={selected.id}
                message={selected}
                player={player}
                onDirty={(value) => {
                  studyDirty.current = value;
                }}
                save={async (study) => {
                  const next = { ...selected, study };
                  await saveMessage(next);
                  setSelected(next);
                  await refresh();
                }}
              />
              <label htmlFor="transcript">
                Formatted transcript (editable Markdown)
                {dirty ? " · Unsaved edits" : ""}
              </label>
              <textarea
                id="transcript"
                className="transcript-editor"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setDirty(true);
                }}
                spellCheck
              />
              <div className="document-tools">
                <button className="primary" onClick={saveDraft}>
                  Save edits
                </button>
                <button
                  className="outline"
                  onClick={() => {
                    if (
                      dirty &&
                      !confirm(
                        "Replace your unsaved edits with the original recognized transcript?",
                      )
                    )
                      return;
                    setDraft(formatTranscript(selected));
                    setDirty(true);
                  }}
                >
                  Format from original
                </button>
                <button
                  className="outline"
                  onClick={() =>
                    downloadBlob(
                      new Blob([draft], {
                        type: "text/markdown;charset=utf-8",
                      }),
                      `abide-${selected.id}.md`,
                    )
                  }
                >
                  <Download size={16} /> Markdown
                </button>
                <button
                  className="outline"
                  onClick={() =>
                    downloadBlob(
                      new Blob([draft.replace(/^#{1,6}\s/gm, "")], {
                        type: "text/plain;charset=utf-8",
                      }),
                      `abide-${selected.id}.txt`,
                    )
                  }
                >
                  Plain text
                </button>
              </div>
              <details className="document-preview">
                <summary>Preview formatted document</summary>
                <div>
                  {draft
                    .split(/\n\n+/)
                    .map((block, i) =>
                      block.startsWith("# ") ? (
                        <h2 key={i}>{block.slice(2)}</h2>
                      ) : block.startsWith("## ") ? (
                        <h3 key={i}>{block.slice(3)}</h3>
                      ) : block === "---" ? (
                        <hr key={i} />
                      ) : (
                        <p key={i}>{block}</p>
                      ),
                    )}
                </div>
              </details>
              <p className="small-print">
                Formatting adds title, date, speaker, timestamps and paragraphs.
                It does not invent a summary or rewrite the speaker’s meaning.
                Review names, Scripture references, punctuation and recognition
                errors against the audio.
              </p>
            </>
          ) : (
            <div className="transcript-empty">
              <Mic size={48} strokeWidth={1} />
              <h3>Be present. Keep the message.</h3>
              <p>
                Start a recording or choose a saved message to review its audio
                and transcript.
              </p>
              <ul>
                <li>Chunked, device-local audio storage</li>
                <li>Optional browser-powered live transcription</li>
                <li>Editable, timestamped document</li>
                <li>Audio, Markdown and text downloads</li>
              </ul>
            </div>
          )}
          <p className="small-print storage-warning">
            Stored in this browser, not automatically backed up or encrypted.
            Clearing site data removes recordings. Installed and browser copies
            may not share storage on every mobile platform. Large recordings
            need a desktop browser’s streaming download option.
          </p>
        </section>
      </div>
    </section>
  );
}
