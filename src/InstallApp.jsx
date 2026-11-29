import React, { useEffect, useState } from "react";
import { Download, Check, X, Smartphone } from "lucide-react";
export default function InstallApp() {
  const [prompt, setPrompt] = useState(null),
    [installed, setInstalled] = useState(false),
    [open, setOpen] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    const media = window.matchMedia("(display-mode: standalone)");
    const update = () =>
      setInstalled(media.matches || window.navigator.standalone === true);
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
    media.addEventListener("change", update);
    const escape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
      media.removeEventListener("change", update);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const trap = (event) => {
      if (event.key === "Tab") {
        event.preventDefault();
        document.querySelector(".install-overlay .close")?.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      document.querySelector(".install-button")?.focus();
    };
  }, [open]);
  async function install() {
    if (prompt) {
      try {
        await prompt.prompt();
        const result = await prompt.userChoice;
        setMessage(
          result.outcome === "accepted"
            ? "Installation requested. Your browser will complete it."
            : "Installation cancelled. You can try again from your browser menu.",
        );
        setPrompt(null);
        setOpen(true);
      } catch {
        setOpen(true);
      }
    } else setOpen(true);
  }
  return (
    <>
      <button
        className="install-button"
        onClick={install}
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
                  Install this web app on your home screen. No app store or
                  account required.
                </p>
                <h3>iPhone & iPad</h3>
                <p>
                  Open this page directly in <strong>Safari</strong>. Tap{" "}
                  <strong>Share → Add to Home Screen → Add</strong>. Enable
                  “Open as Web App” if offered.
                </p>
                <h3>Android</h3>
                <p>
                  Open in <strong>Chrome</strong>. Tap the browser menu{" "}
                  <strong>⋮ → Install app</strong> or{" "}
                  <strong>Add to Home screen</strong>, then confirm.
                </p>
                <h3>Desktop</h3>
                <p>
                  Use the install icon in Chrome or Edge’s address bar, or the
                  browser’s app installation menu.
                </p>
              </>
            )}
            <p className="message-alert">
              Using the embedded preview? Open the preview in its own browser
              tab first. Installation and microphone permissions may be
              unavailable inside an embedded frame.
            </p>
            <small>
              Load the app online once before using it offline. Installation
              does not remove browser recording limits or enable background
              recording. Export your notes and audio before clearing browser
              data.
            </small>
          </section>
        </div>
      )}
    </>
  );
}
