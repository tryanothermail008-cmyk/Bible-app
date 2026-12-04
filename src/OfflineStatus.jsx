import React, { useEffect, useState } from "react";
import { WifiOff, Download, Check, RefreshCw } from "lucide-react";
import { registerOffline, offlineRequest, useConnectivity } from "./offline";
export default function OfflineStatus() {
  const online = useConnectivity(),
    [status, setStatus] = useState({ ready: false, pending: true }),
    [busy, setBusy] = useState(false),
    [open, setOpen] = useState(false),
    [storageMessage, setStorageMessage] = useState("");
  useEffect(() => {
    let alive = true,
      interval;
    const subscriptions = [];
    const check = () =>
      offlineRequest()
        .then((s) => {
          if (alive) setStatus(s);
        })
        .catch((e) => {
          if (alive) setStatus({ ready: false, error: e.message });
        });
    registerOffline()
      .then((reg) => {
        if (!alive) return;
        const watch = () => {
          const worker = reg.installing;
          if (worker) {
            worker.addEventListener("statechange", check);
            subscriptions.push(() =>
              worker.removeEventListener("statechange", check),
            );
          }
        };
        watch();
        reg.addEventListener("updatefound", watch);
        subscriptions.push(() => reg.removeEventListener("updatefound", watch));
        check();
      })
      .catch((e) => {
        if (alive) setStatus({ ready: false, error: e.message });
      });
    navigator.serviceWorker?.addEventListener("controllerchange", check);
    const visible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", visible);
    interval = setInterval(check, 30000);
    return () => {
      alive = false;
      clearInterval(interval);
      subscriptions.forEach((fn) => fn());
      navigator.serviceWorker?.removeEventListener("controllerchange", check);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [online]);
  async function prepare() {
    setBusy(true);
    try {
      const result = await offlineRequest("PREPARE_OFFLINE");
      setStatus(result);
      if (result.pending)
        setStatus({
          ...result,
          error:
            "Initial download is still preparing. Keep this page open online and check again shortly.",
        });
    } catch (e) {
      setStatus({ ready: false, error: e.message });
    } finally {
      setBusy(false);
    }
  }
  async function persist() {
    try {
      const granted = await navigator.storage?.persist?.();
      setStorageMessage(
        granted
          ? "Browser storage persistence granted. Clearing site data still deletes local content."
          : "Persistent storage was not granted or is unsupported. Keep external backups of important notes and recordings.",
      );
    } catch {
      setStorageMessage(
        "Unable to request storage persistence. Keep external backups.",
      );
    }
  }
  return (
    <section className="offline-status" aria-label="Offline readiness">
      <div className="offline-summary">
        <span>
          {online ? <Download size={16} /> : <WifiOff size={16} />}{" "}
          {online ? "Online" : "You’re offline"}
        </span>
        <span role="status" data-testid="offline-state">
          {status.ready
            ? "Offline reading ready"
            : status.pending
              ? "Preparing offline files…"
              : "Offline download incomplete"}
        </span>
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="offline-details"
        >
          {open ? "Hide details" : "Offline readiness"}
        </button>
      </div>
      {open && (
        <div id="offline-details" className="offline-details">
          <h3>Take your quiet place with you.</h3>
          <p>
            {status.ready
              ? "All three Bible editions, the app screen files, icons and license notice are saved on this device."
              : "Connect to download the app and all three Bible editions (about 14 MB plus app files) before going offline."}
          </p>
          <ul>
            <li>
              <Check size={14} /> Offline after download: reading, search, saved
              verses, notes, plans and prayer journal.
            </li>
            <li>
              <Check size={14} /> Local microphone recording, audio playback and
              transcript editing/export work without a server, subject to
              browser support and permissions.
            </li>
            <li>
              Automatic transcription is not guaranteed offline. The current
              speech service may require internet; use audio-only recording
              offline.
            </li>
            <li>
              Read-aloud needs an installed local voice. Remote voices and
              external source links need internet.
            </li>
          </ul>
          {status.error && <p className="message-alert">{status.error}</p>}
          {status.missing?.length > 0 && !status.pending && (
            <p className="small-print">Missing: {status.missing.join(", ")}</p>
          )}
          {status.updateWaiting && (
            <p className="message-alert">
              An update is downloaded. Save/stop any recording, close all Abide
              tabs and installed windows, then reopen to activate it.
            </p>
          )}
          <div className="document-tools">
            <button className="outline" disabled={busy} onClick={prepare}>
              <RefreshCw size={15} />
              {busy
                ? "Checking / downloading…"
                : status.ready
                  ? "Verify offline files"
                  : "Prepare / repair offline files"}
            </button>
            <button className="outline" onClick={persist}>
              Request persistent storage
            </button>
          </div>
          {storageMessage && (
            <p role="status" className="small-print">
              {storageMessage}
            </p>
          )}
          <p className="small-print">
            A first online download is required. Clearing site data or browser
            storage eviction removes offline files and personal data. Readiness
            checks files, not a guarantee against future deletion. First-visit
            browsers cannot open a site they have never downloaded.
          </p>
        </div>
      )}
    </section>
  );
}
