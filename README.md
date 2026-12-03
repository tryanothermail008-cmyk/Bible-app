# Abide · Bible & daily devotion

A mobile-friendly, local-first Bible app built with React and Vite. Includes ASV, KJV and Open Yoruba Contemporary Bible (OYCB), chapter navigation, full-text search, edition-specific saved verses/highlights/reflections, three Scripture reading plans, a prayer journal, adjustable font size, dark mode and device read-aloud.

## Two readings in 365 days

The new Today/Plans journey offers 364-day or six-day-week rhythms, word-balanced morning/afternoon/evening portions, separate round marks, text-derived quizzes, verse memory, daily reflection, calendar reminders and gentle catch-up. See [the journey guide](docs/TWICE-THROUGH-JOURNEY.md) for exact completion rules, tests and limits. This increment is not yet deployed.

## Public Apps tab

**Apps → HYMN / Concordance / Commentary** is available to everyone without signing in or importing. HYMN contains all 62 lyric texts from the supplied hymnbook. Commentary contains six labeled introductory editorial notes. Documentary links and the separate device-local Personal library are also under Apps. See [scope, content boundaries and verification](docs/PUBLIC-APPS.md).

## Bible translations

Use the Bible toolbar's translation button to choose **ASV, KJV or OYCB**. All three contain 66 books and are bundled for offline reading. OYCB is the openly licensed contemporary Yoruba edition, explicitly distinguished from the separately distributed YCB edition. Yoruba search supports input without tone marks.

**NKJV, MSG, GNT, AMP, NLT, GW and ERV are requested but not bundled:** no open full-text redistribution permission has been verified. “THE WORD” and “God's word” were confirmed to mean the same GW translation. They appear as unavailable catalog entries, never as mislabeled ASV text.

See [translation status, licenses and data provenance](docs/TRANSLATIONS.md). The OYCB data adaptation is CC BY-SA 4.0; its notice is [bundled with the app](public/licenses/oycb.txt). KJV territorial rights, notably UK Crown rights, still require deployment review.

## Mobile installation and live messages

- Use **Install app** in the header on any browser. The panel detects the device/browser and provides selectable instructions for iPhone/iPad, Samsung Internet, Firefox/Edge Android, other Android browsers, Safari Mac and desktop Chromium. A native install action appears only when the browser offers it; some browsers only create a home-screen shortcut. Copy the app link to leave in-app/embedded browsers. See [installation and Beblia review](docs/INSTALLATION-AND-BEBLIA.md).
- Open **Messages** to record with microphone permission and consent. Audio is saved in IndexedDB chunks approximately every 10 seconds, with pause/resume, saved-session recovery, playback and download.
- **Live transcription is opt-in and browser-dependent.** It may send speech to the browser vendor's service and require internet. Unsupported browsers can still record audio. Transcription of saved/imported audio and AI rewriting are not connected to a backend.
- Transcripts include headings, metadata, approximate timestamps and paragraphs. Edit and preview them; export Markdown/plain text. Review recognition errors against the audio.
- There is **no app-imposed time cap**, but storage, battery and browser/OS interruptions prevent an unlimited-duration guarantee. Keep the app in the foreground with the screen on. Large-file download uses desktop File System Access where available; fallback in-memory playback/download is limited to 250 MB.
- Recordings and transcripts are not automatically backed up or encrypted by Abide. Manual file backup is available. Export important recordings. Clearing browser data deletes them. Installation does not grant background microphone permissions.

See [the current feature matrix](docs/FEATURE-MATRIX.md) for competitor feature outlines, exact delivery status, mobile instructions, long-recording limits and the next-phase transcription architecture.

## Offline use

After a complete first online download, the core Bible/journal features and local message recording work offline. The **Offline readiness** panel verifies all required files, offers repair and requests persistent storage. Automatic transcription is disabled while offline; recorded audio and editable transcripts remain available. Offline read-aloud requires an installed local voice. See [the offline feature and testing guide](docs/OFFLINE.md).

Production builds now version the offline cache using the bundle contents. Save recordings and close old app windows to activate a downloaded update. First-time downloads, missing-file repair and external links still need internet. Offline does not mean unlimited/permanent device storage.

## Saved-message search

Search device-local titles, speakers, transcripts, study notes and bookmark labels, with accent-insensitive matching. Filter for saved audio, study notes or interrupted recordings; sort by date, title or duration. Audio itself is not searched.

## Sermon study workspace

Saved messages now include personal study fields, timestamped bookmarks, playback jumps and separate Markdown study-note export. Saved study data is included in portable backups. See [the sermon workspace guide](docs/SERMON-WORKSPACE.md). On-device saved-audio transcription is still pending model/runtime validation.

## Study and portable backups

Passage aliases/ranges, side-by-side translation comparison, tagged study notebooks, verse-by-verse read-aloud controls and manual JSON backup/restore are implemented. See [Phase 1 guide and remaining roadmap](docs/PHASE1.md) for limits and verification. The completed offline/study release was deployed to https://abide-bible-seven.vercel.app on 29 November 2026.

## Run

```sh
npm ci
npm run dev
# Production preview
npm run build
npm run preview -- --port 4173
```

The live preview uses port 4173. The app uses same-origin assets and accepts Arena preview hosts. For local production changes, rebuild before refreshing the preview.

## Checks

```sh
npm run test:data
npm run build
# Start the production preview in another terminal first.
npm run test:browser
npm run test:messages
npm run test:translations
npm run test:install
npm run test:offline
```

The browser smoke test uses an npm-distributed Chromium binary for this Linux sandbox; it writes ignored screenshots under `test-results/`. Other operating systems may require a platform-native Playwright browser and a corresponding launcher change.

## Research, scope and data

See [the research and feature report](docs/BIBLE-APP-RESEARCH.md) for the YouVersion, Olive Tree, Logos and Blue Letter Bible comparison, interaction workflows, implementation scope, source references and prioritized roadmap.

- ASV and KJV text come through [Scrollmapper](https://github.com/scrollmapper/bible_databases); repository notice in [DATA-LICENSE.txt](docs/DATA-LICENSE.txt). OYCB comes from an open-licensed Biblica/eBible JSON snapshot. Text bundles total roughly 14 MB and are intentionally included for offline reading; first-load caching may transfer them more than once. Attribution, source revisions, transformations and checksums are in [TRANSLATIONS.md](docs/TRANSLATIONS.md). No paid modern translations were imported.
- Bible notes, prayers and progress use localStorage; message audio and transcripts use IndexedDB. No account, app backend or cloud backup. Clearing site data removes this content. Do not use shared devices for sensitive journal content. Browser-powered speech recognition has separate privacy/network behavior disclosed before opt-in.
- Offline caching requires a first successful online load on HTTPS or localhost. The first Bible download is several MB. Device read-aloud may require an installed offline voice.
- This is a working web prototype, not a native app-store release. Licensed Bible narration, original-language study, notifications, social groups and cross-device sync are future work. Recording your own messages is implemented; reliable post-recording transcription awaits a feasible on-device model.

## REA installation

[REA](https://github.com/morluto/rea) 6.10.1 is installed from source in the local `rea/` directory at revision `4dafa3a58e0b7d023798bc669142be0b3f259b43`.
A workspace-local Node 24.22.3 runtime avoids changing the system Node installation.

From this repository root:

```sh
./scripts/rea --help
./scripts/rea --version
./scripts/rea doctor
```

To recreate the installation (requires git, npm and network access):

```sh
./scripts/install-rea.sh
```

The upstream source checkout, dependencies and compiled artifacts are intentionally excluded from this repository's Git history. Runtime dependency metadata and the installer are retained for reproducibility.

### Verification and remaining configuration

- Source dependency installation and build completed successfully.
- CLI help and version commands work.
- `doctor` reports missing optional analysis engines (including Ghidra, IDA, Hopper, jadx and Kuna) and missing client skill configuration. Those workflows require separate provider setup.
- Setup's dry run detected no supported agent clients, so no MCP client configuration was modified. On a host with your preferred client installed, run `./scripts/rea setup`.
- Dependency installation reported two moderate vulnerabilities; no potentially breaking automatic audit fixes were applied.

Use the workspace launcher above rather than the global `rea` command: the system Node version is too old for REA.
