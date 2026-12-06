import React, { useEffect, useMemo, useState } from "react";
import { useSaved, stored } from "./local-state";
import {
  localDate,
  addDays,
  dayNumber,
  schedule,
  validJourney,
} from "./journey";
import {
  emptyCalendar,
  validCalendar,
  occurs,
  dueEvents,
  exportCalendar,
} from "./calendar";
import { parseReference } from "./references";
import { downloadBlob } from "./message-store";

export default function Calendar({ visible, library, onRead, onShow }) {
  useEffect(() => {
    const show = (event) => {
      if (event.data?.type === "OPEN_CALENDAR") onShow();
    };
    navigator.serviceWorker?.addEventListener("message", show);
    if (new URL(location.href).searchParams.get("view") === "calendar") {
      onShow();
      history.replaceState(null, "", location.pathname);
    }
    return () => navigator.serviceWorker?.removeEventListener("message", show);
  }, [onShow]);
  const [data, setData] = useSaved("calendar", emptyCalendar);
  const safe = validCalendar(data) ? data : emptyCalendar;
  const [date, setDate] = useState(localDate());
  const [month, setMonth] = useState(localDate().slice(0, 7));
  const [draft, setDraft] = useState(null),
    [message, setMessage] = useState("");
  const [alert, setAlert] = useState(null);
  const journey = stored("journey", null);
  const plan = useMemo(
    () => schedule(library.asv, journey?.mode),
    [library.asv, journey?.mode],
  );
  const hasJourney = validJourney(journey, library.asv);
  const assigned = hasJourney
    ? plan[dayNumber(date) - dayNumber(journey.start)] || []
    : [];
  const events = safe.events
    .filter((e) => occurs(e, date))
    .sort((a, b) => a.time.localeCompare(b.time));
  useEffect(() => {
    if (!safe.notifications) return;
    let active = true;
    const tick = async () => {
      const deliver = async () => {
        if (!active) return;
        let delivered;
        try {
          delivered = JSON.parse(
            localStorage.getItem("abide-calendar-delivered") || "{}",
          );
        } catch {
          delivered = {};
        }
        const today = localDate();
        if (delivered.date !== today) delivered = { date: today, ids: [] };
        if (!Array.isArray(delivered.ids)) delivered.ids = [];
        for (const event of dueEvents(safe.events)) {
          const key = `${event.id}:${event.time}`;
          if (delivered.ids.includes(key)) continue;
          // Claim before delivery, including when multiple tabs are open.
          delivered.ids.push(key);
          try {
            localStorage.setItem(
              "abide-calendar-delivered",
              JSON.stringify(delivered),
            );
          } catch {
            setMessage(
              "Reminder history could not be saved. Check device storage.",
            );
            return;
          }
          setAlert(event);
          if (
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            try {
              const reg = await navigator.serviceWorker?.getRegistration();
              if (reg)
                await reg.showNotification("Abide reminder", {
                  body: event.title,
                  tag: `abide-${today}-${key}`,
                  icon: "/icon-192.png",
                  data: { calendar: true },
                });
            } catch {
              setMessage(
                "System notification unavailable. Your reminder is shown inside Abide.",
              );
            }
          }
        }
      };
      if (navigator.locks)
        await navigator.locks.request("abide-calendar-reminders", deliver);
      else await deliver();
    };
    tick();
    const timer = setInterval(tick, 15000);
    const wake = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", wake);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [safe.events, safe.notifications]);
  async function enable() {
    setData({ ...safe, notifications: true });
    if (!("Notification" in window)) {
      setMessage(
        "This browser supports in-app reminders only. For system alerts on iPhone/iPad, install Abide to the Home Screen in a supported iOS version.",
      );
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setMessage(
        result === "granted"
          ? "System notifications enabled. Keep Abide running for scheduled checks, online or offline."
          : "System permission was not granted. In-app reminders remain enabled. You can change permission in browser settings.",
      );
    } catch {
      setMessage(
        "System notifications are unavailable. In-app reminders remain enabled.",
      );
    }
  }
  async function testNotification() {
    setAlert({ title: "Your test reminder", date: localDate() });
    try {
      if (!("Notification" in window) || Notification.permission !== "granted")
        throw Error();
      const reg = await navigator.serviceWorker?.getRegistration();
      if (!reg) throw Error();
      await reg.showNotification("Abide reminder", {
        body: "Notifications work without an internet connection while Abide is running.",
        tag: "abide-test",
        data: { calendar: true },
      });
      setMessage(
        "Test notification sent. Device notification and Do Not Disturb settings may silence it.",
      );
    } catch {
      setMessage(
        "Test shown inside Abide. Enable system notifications for an operating-system alert.",
      );
    }
  }
  function save(e) {
    e.preventDefault();
    const next = {
      ...safe,
      events: [
        ...safe.events.filter((x) => x.id !== draft.id),
        { ...draft, title: draft.title.trim() },
      ],
    };
    if (!validCalendar(next)) {
      setMessage("Check the event fields. Maximum 2,000 events.");
      return;
    }
    setData(next);
    setDraft(null);
    setMessage("Event saved on this device.");
  }
  function newEvent() {
    setDraft({
      id: crypto.randomUUID(),
      date,
      time: "08:00",
      title: "",
      kind: "event",
      repeat: "none",
      notes: "",
      reference: "",
      remind: true,
    });
  }
  function openReference(e) {
    try {
      const ref = parseReference(e.reference, library.asv);
      onRead(ref.b, ref.c, "asv", ref);
    } catch (error) {
      setMessage(error.message);
    }
  }
  const start = `${month}-01`,
    weekday = new Date(`${start}T12:00:00`).getDay();
  const count = new Date(
    Number(month.slice(0, 4)),
    Number(month.slice(5)),
    0,
  ).getDate();
  function moveMonth(n) {
    const d = new Date(`${start}T12:00:00`);
    d.setMonth(d.getMonth() + n);
    setMonth(localDate(d).slice(0, 7));
  }
  return (
    <>
      {alert && (
        <div className="calendar-alert" role="status">
          <strong>Abide reminder: {alert.title}</strong>
          <button onClick={() => setAlert(null)}>Dismiss reminder</button>
        </div>
      )}
      {visible && (
        <section className="calendar-page">
          <div className="eyebrow">MAKE ROOM FOR WHAT MATTERS</div>
          <h1>Your calendar</h1>
          <p>
            Reading, prayer and daily life, together. Stored on this device and
            available without internet.
          </p>
          <div className="calendar-actions">
            <button className="primary" onClick={newEvent}>
              Add event
            </button>
            <button
              className="outline"
              onClick={() => {
                setDate(localDate());
                setMonth(localDate().slice(0, 7));
              }}
            >
              Go to today
            </button>
            <button
              className="outline"
              disabled={!safe.events.length}
              onClick={() =>
                downloadBlob(
                  new Blob([exportCalendar(safe.events)], {
                    type: "text/calendar;charset=utf-8",
                  }),
                  "abide-calendar.ics",
                )
              }
            >
              Export to device calendar
            </button>
          </div>
          <details>
            <summary>Notifications and privacy</summary>
            <p>
              Reminders work online and offline while Abide is running. Browser
              suspension or closing the app stops scheduled checks. On
              reopening, reminders due today are shown once; earlier days are
              not repeated. System alerts require permission and may show event
              titles on your lock screen.
            </p>
            <p>
              For reminders while Abide is closed, export and import events into
              your device calendar. Check its alarm settings after import.
              Export is a copy, not synchronisation; repeating imports can
              duplicate events. Times follow your device’s local timezone. No
              account or server is used.
            </p>
            <button className="outline" onClick={enable}>
              Enable notifications
            </button>{" "}
            <button className="outline" onClick={testNotification}>
              Send test notification
            </button>{" "}
            <button
              disabled={!safe.notifications}
              onClick={() => {
                setData({ ...safe, notifications: false });
                setAlert(null);
              }}
            >
              Turn reminders off
            </button>
            <p>
              In-app reminders: {safe.notifications ? "enabled" : "off"}. Events
              and preferences are included in Abide backups; system permission
              must be granted separately on each device.
            </p>
          </details>
          {message && <p role="status">{message}</p>}
          <div className="calendar-actions">
            <button aria-label="Previous month" onClick={() => moveMonth(-1)}>
              ←
            </button>
            <h2>
              {new Date(`${start}T12:00:00`).toLocaleDateString(undefined, {
                month: "long",
                year: "numeric",
              })}
            </h2>
            <button aria-label="Next month" onClick={() => moveMonth(1)}>
              →
            </button>
          </div>
          <div className="calendar-grid">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((x) => (
              <span key={x}>{x}</span>
            ))}
            {Array.from({ length: weekday }, (_, i) => (
              <span key={`blank${i}`} />
            ))}
            {Array.from({ length: count }, (_, i) => {
              const d = addDays(start, i),
                n = safe.events.filter((e) => occurs(e, d)).length;
              return (
                <button
                  key={d}
                  aria-label={`${d}${n ? `, ${n} events` : ""}`}
                  aria-pressed={date === d}
                  aria-current={d === localDate() ? "date" : undefined}
                  onClick={() => {
                    setDate(d);
                    setDraft(null);
                  }}
                >
                  {i + 1}
                  {n > 0 && <small> • {n}</small>}
                </button>
              );
            })}
          </div>
          <label>
            Agenda date
            <input
              type="date"
              value={date}
              onChange={(e) => {
                if (e.target.value) {
                  setDate(e.target.value);
                  setMonth(e.target.value.slice(0, 7));
                  setDraft(null);
                }
              }}
            />
          </label>
          <h2>Agenda · {date}</h2>
          <article className="calendar-card">
            <h3>Your Bible reading</h3>
            {!hasJourney ? (
              <p>
                Start your twice-through Bible journey under Plans to see its
                reading dates here.
              </p>
            ) : (
              <>
                <p>
                  Original schedule ·{" "}
                  {assigned.length
                    ? "Scheduled chapters below. Completion is tracked separately in Plans."
                    : "No scheduled chapters for this date. Rest or revisit a passage."}{" "}
                  Adaptive catch-up suggestions remain in Plans.
                </p>
                {assigned.map((item) => (
                  <button
                    className="outline"
                    key={item.id}
                    onClick={() =>
                      onRead(item.b, item.c, journey.translation || "asv")
                    }
                  >
                    {item.label} · round {item.round}
                    {journey.marks[item.id] ? " · Read" : ""}
                  </button>
                ))}
              </>
            )}
          </article>
          {!events.length && <p>No personal events for this date.</p>}
          {events.map((e) => (
            <article className="calendar-card" key={e.id}>
              <h3>
                {e.time} · {e.title}
              </h3>
              <p>
                {e.kind} · {e.repeat === "none" ? "One time" : e.repeat} ·{" "}
                {e.remind ? "Reminder requested" : "No reminder"}
              </p>
              {e.reference && (
                <button className="outline" onClick={() => openReference(e)}>
                  {e.reference}
                </button>
              )}
              <p className="calendar-notes">{e.notes}</p>
              <button onClick={() => setDraft({ ...e })}>
                Edit{e.repeat !== "none" ? " series" : ""}
              </button>{" "}
              <button
                onClick={() => {
                  if (confirm("Delete this event and all its repetitions?")) {
                    setData({
                      ...safe,
                      events: safe.events.filter((x) => x.id !== e.id),
                    });
                    setDraft(null);
                  }
                }}
              >
                Delete{e.repeat !== "none" ? " series" : ""}
              </button>
            </article>
          ))}
          {draft && (
            <form className="calendar-form" onSubmit={save}>
              <h2>
                {safe.events.some((e) => e.id === draft.id)
                  ? "Edit event"
                  : "New event"}
              </h2>
              <label>
                Event title
                <input
                  autoFocus
                  required
                  maxLength={200}
                  value={draft.title}
                  onChange={(e) =>
                    setDraft({ ...draft, title: e.target.value })
                  }
                />
              </label>
              <label>
                Event date
                <input
                  type="date"
                  required
                  value={draft.date}
                  onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                />
              </label>
              <label>
                Event time
                <input
                  type="time"
                  required
                  value={draft.time}
                  onChange={(e) => setDraft({ ...draft, time: e.target.value })}
                />
              </label>
              <label>
                Category
                <select
                  aria-label="Category"
                  value={draft.kind}
                  onChange={(e) => setDraft({ ...draft, kind: e.target.value })}
                >
                  {["event", "prayer", "devotional", "reading"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label>
                Repeat
                <select
                  aria-label="Repeat"
                  value={draft.repeat}
                  onChange={(e) =>
                    setDraft({ ...draft, repeat: e.target.value })
                  }
                >
                  {["none", "daily", "weekly"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label>
                Linked passage (ASV)
                <input
                  placeholder="John 3:16"
                  maxLength={200}
                  value={draft.reference}
                  onChange={(e) =>
                    setDraft({ ...draft, reference: e.target.value })
                  }
                />
              </label>
              <label>
                Notes and reflection
                <textarea
                  maxLength={8000}
                  value={draft.notes}
                  onChange={(e) =>
                    setDraft({ ...draft, notes: e.target.value })
                  }
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={draft.remind}
                  onChange={(e) =>
                    setDraft({ ...draft, remind: e.target.checked })
                  }
                />{" "}
                Remind me at this time (enable notifications above)
              </label>
              <button className="primary" type="submit">
                Save event
              </button>
              <button type="button" onClick={() => setDraft(null)}>
                Cancel
              </button>
            </form>
          )}
        </section>
      )}
    </>
  );
}
