import React, { useEffect, useState } from "react";
import { Download, Check, X, Smartphone, Copy } from "lucide-react";
import {
  detectInstallGuide,
  installGuides,
  isInAppBrowser,
} from "./install-guides";
export default function InstallApp() {
  const [prompt, setPrompt] = useState(null),
    [installed, setInstalled] = useState(false),
    [open, setOpen] = useState(false),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const [guideId, setGuideId] = useState(() =>
    detectInstallGuide(
      navigator.userAgent,
      navigator.platform,
      navigator.maxTouchPoints,
    ),
  );
  const guide = installGuides[guideId];
  const embedded =
    window.self !== window.top || isInAppBrowser(navigator.userAgent);
  useEffect(() => {
    const media = window.matchMedia("(display-mode: standalone)");
    const update = () =>
      setInstalled(media.matches || navigator.standalone === true);
    update();
    const ready = (e) => {
      e.preventDefault();
      setPrompt(e);
    };
    const done = () => {
      setInstalled(true);
      setPrompt(null);
      setMessage("Abide has been installed.");
    };
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    if (media.addEventListener) media.addEventListener("change", update);
    else media.addListener?.(update);
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
      if (media.removeEventListener)
        media.removeEventListener("change", update);
      else media.removeListener?.(update);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab") {
        const nodes = [
          ...document.querySelectorAll(
            ".install-overlay button,.install-overlay select,.install-overlay input,.install-overlay a[href]",
          ),
        ].filter((n) => !n.disabled);
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.querySelector(".install-button")?.focus();
    };
  }, [open]);
  async function install() {
    if (!prompt || busy) return;
    setBusy(true);
    setMessage("");
    try {
      await prompt.prompt();
      const result = await prompt.userChoice;
      setMessage(
        result.outcome === "accepted"
          ? "Installation requested. Your browser will complete it."
          : "Installation cancelled. You can still use the browser-menu instructions below.",
      );
    } catch {
      setMessage(
        "The browser could not open its install prompt. Use the instructions below.",
      );
    } finally {
      setPrompt(null);
      setBusy(false);
    }
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin + "/");
      setMessage("App link copied. Paste it into the browser you want to use.");
    } catch {
      setMessage(
        "Copy is unavailable here. Select and copy the app address below.",
      );
    }
  }
  return (
    <>
      <button
        className="install-button"
        onClick={() => setOpen(true)}
        aria-label="Install Abide"
      >
        {installed ? <Check size={17} /> : <Download size={17} />}
        <span>{installed ? "Installed" : "Install app"}</span>
      </button>
      {open && (
        <div className="overlay install-overlay" onClick={() => setOpen(false)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Install Abide"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              autoFocus
              className="close"
              aria-label="Close install instructions"
              onClick={() => setOpen(false)}
            >
              <X />
            </button>
            <Smartphone size={32} />
            <h2>Your quiet place. One tap away.</h2>
            {message && <p role="status">{message}</p>}
            {installed ? (
              <p>Abide is already running as an installed app.</p>
            ) : (
              <>
                <p>
                  Install or add Abide to your home screen. The steps depend on
                  your browser—not just Chrome.
                </p>
                {prompt && !embedded && (
                  <button
                    className="primary native-install"
                    disabled={busy}
                    onClick={install}
                  >
                    <Download size={17} />
                    {busy
                      ? "Waiting for browser…"
                      : "Install with this browser"}
                  </button>
                )}
                {!prompt && (
                  <p className="small-print">
                    This browser has not offered an automatic install prompt.
                    Use its menu or Share action instead; the missing prompt
                    does not necessarily mean installation is unsupported.
                  </p>
                )}
                <label
                  className="install-guide-label"
                  htmlFor="install-browser"
                >
                  Instructions for
                </label>
                <select
                  id="install-browser"
                  value={guideId}
                  onChange={(e) => setGuideId(e.target.value)}
                >
                  {Object.entries(installGuides).map(([id, g]) => (
                    <option key={id} value={id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <h3>{guide.name}</h3>
                <ol className="install-steps">
                  {guide.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <p>{guide.note}</p>
                <details className="install-ios-help">
                  <summary>iPhone & iPad quick help</summary>
                  <p>
                    Use Share → Add to Home Screen. On older iOS or when the
                    action is missing, open the link in Safari first. An in-page
                    automatic install prompt is not supported on iOS.
                  </p>
                </details>
              </>
            )}
            {embedded && (
              <p className="message-alert">
                You appear to be in an embedded or in-app browser. Open the app
                address below in your full browser first. Installation and
                microphone permissions may be unavailable here.
              </p>
            )}
            {!window.isSecureContext && (
              <p className="message-alert">
                Installation requires HTTPS (or localhost for development). Open
                the secure deployed app address.
              </p>
            )}
            <div className="install-link">
              <label htmlFor="install-address">App address</label>
              <input
                id="install-address"
                readOnly
                value={window.location.origin + "/"}
                onFocus={(e) => e.target.select()}
              />
              <button className="outline" onClick={copyLink}>
                <Copy size={15} /> Copy app link
              </button>
            </div>
            <small>
              Load online once before going offline. Installation does not grant
              background recording or unlimited storage. Browser/installed
              copies may not share notes or recordings—export important data
              before switching. The app remains usable on the web if your
              browser cannot install it.
            </small>
          </section>
        </div>
      )}
    </>
  );
}
