# Offline operation

## What works

After one complete online preparation, ASV, KJV and OYCB reading, chapter navigation, local search, bookmarks/highlights/reflections, plan progress, prayer entries, local message recording/playback and manual transcript editing/export work without a server connection. Existing browser permissions, media support and storage availability still apply.

Automatic speech recognition is **not an offline feature** in this build. The browser speech service may require internet. Offline mode disables it; loss of connectivity stops recognition without stopping the separate audio recorder. Regaining connectivity does not silently restart speech uploads. Previously recognized text remains available, and transcripts can be manually edited offline.

Device read-aloud is allowed offline only when a matching voice reports `localService`. Voice availability and quality are OS/browser dependent. External links, publishing, installation from a never-visited origin and fetching missing resources require internet.

This is not a claim that every app feature works offline on every device. A downloadable on-device speech model and real-phone performance/accuracy testing would be needed for dependable fully offline automatic transcription. No such model is bundled.

## User workflow

1. Open the app online on the device/browser you plan to use.
2. Wait for **Offline reading ready** in the status bar.
3. Open **Offline readiness** to see download details, verify/repair the files, or request persistent browser storage.
4. Reopen the app with connectivity disabled and verify it before relying on it at an event.
5. Keep important recordings and notes backed up externally. Clearing site data, eviction, private browsing cleanup or changing origins may remove/separate local content.

The current three raw Bible bundles total roughly 14 MB, plus app assets. Browser preparation can download assets more than once. Browser storage-persistence requests may be declined; installation alone does not guarantee permanent storage.

## Implementation

- The production service worker precaches the app shell, all three Bible editions, the Yoruba license, icons, manifest, and JS/CSS discovered from the built shell.
- A private cache index records the complete required resource list. Readiness checks every listed resource, not just ASV or the existence of a service worker.
- Core routes/assets are **cache first**, so an unreachable or stalled network does not block normal reading. Missing core resources fall back to the network and return an explicit unavailable response if neither source works.
- Preparation/repair does not report readiness until its full batch succeeds. Existing worker caches are retained until a new complete installation can activate.
- Every production build hashes the built bundle and injects a unique cache name into `dist/sw.js` through `scripts/version-offline-cache.mjs`. This allows cache-first clients to receive future builds instead of remaining indefinitely on an old shell.
- New workers are not forcibly activated during an active session. If an update is waiting, users are instructed to save/stop recording, close all app windows/tabs, and reopen.
- Offline downloads do not contain personal content. Notes/prayers/progress remain in localStorage; messages remain in IndexedDB. Cache cleanup does not deliberately delete personal data.
- The application requests no transcription provider while known offline. Browser online/offline events are hints, not proof of internet reachability; speech errors remain separately reported.
- Service-worker preparation intentionally requires a production bundle. Use `npm run build` and `npm run preview`; the Vite development server is not the offline acceptance environment.

## Tests

`npm run test:offline` uses a real Chromium service worker, Cache Storage, localStorage, IndexedDB and MediaRecorder with a synthetic microphone. With the browser network disabled it checks:

- App reload and persisted translation selection.
- Yoruba reading and tone-mark-insensitive search.
- Notes, prayer and reading-plan changes.
- Actual audio chunk writes, playback metadata, transcript editing and Markdown download.
- Persisted personal content after another offline reload.
- Automatic recognition disabled without contacting a speech service.
- Missing-cache detection, failed repair while offline and successful repair online.

Reader, translation, install-help and message-recording suites also pass. This is not certification of real Android/iOS installation, multi-hour recording, mobile storage eviction, or local voice quality.

## Translation scope

The offline improvement does not add redistribution rights for unavailable translations. NKJV, MSG, GNT, AMP, NLT, GW and ERV remain unbundled pending verified authorization; see `TRANSLATIONS.md` and `INSTALLATION-AND-BEBLIA.md`.

## Release

These changes are in the working branch and local preview. They have not yet been merged or deployed to the existing production Vercel site.
