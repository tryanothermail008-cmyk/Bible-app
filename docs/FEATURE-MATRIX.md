# Abide feature outline and delivery status

Updated 29 November 2026. This document expands [the research report](BIBLE-APP-RESEARCH.md). **“All the best features” is the product direction, not a claim of completed parity with four mature apps.** Features requiring publisher licenses, a backend, user accounts or native-platform support are explicitly marked below.

## 1. What to learn from the referenced apps

### YouVersion — daily use and community

Official reference: https://www.youversion.com/bible-app

- Broad language and translation access; comparison between Bible versions.
- Read and listen to Scripture; offline access where supported by a resource.
- Highlight, bookmark and annotate passages.
- Bible plans and daily spiritual engagement.
- Sharing, church/partner profiles, posts, events and community discovery.

**Adopt in Abide:** a calm daily entry point, fast continuation, annotations and plans first; licensed translations and community features next. Do not copy a proprietary devotional catalog. Audio download permissions must be checked separately from Bible-text permissions.

### Olive Tree — context-aware study

Official reference: https://www.olivetree.com/

- Offline library resources.
- Exact and smart searches, book/range filtering, Greek/Hebrew searching.
- Short, topical and full-Bible plans; reminders and device-to-device continuation.
- Resource Guide surfacing material relevant to the current passage.
- Study Bibles, commentaries, cross-references, parallel passages, introductions, maps and charts.
- Parallel viewing without losing the reading position.

**Adopt in Abide:** passage-linked study and comparison panels after licensing/source validation, rather than an unstructured list of study links.

### Logos — advanced study and research

Official reference: https://www.logos.com/bible-app

- Notes, highlights, reading plans and commentaries.
- Split panes and tabbed reference browsing.
- Greek/Hebrew word meanings and Passage Guide.
- Custom reading plans.
- Access to and synchronization of a personal resource library.
- Library/feature entitlements: a free download does not imply all content is free.

**Adopt in Abide:** stable verse anchors, organized personal study, multi-resource reading and optional sync. Advanced original-language analysis needs vetted datasets, not fabricated word definitions.

### Blue Letter Bible — verse-level word study

Official references: https://www.blueletterbible.org/android/ and https://www.blueletterbible.org/iPhone/faq.cfm

- Interlinear/concordance and Strong’s-number-based word lookup.
- Hebrew/Greek lexicons, dictionaries and word studies.
- Treasury of Scripture Knowledge and text commentaries.
- Notebooks, verse tags/folders, highlights, parallel Bibles and reading controls.
- Some analysis is translation-dependent and requires an internet connection.

**Adopt in Abide:** clear verse-action menus with study resources attached to the selected passage. Keep original text, scholarly resources and personal interpretations visibly distinct.

This is a public-source outline, not an exhaustive platform-by-platform test. No competitor APK, premium account or proprietary source code was inspected.

## 2. Abide status today

| Feature | Status | Scope / dependency |
|---|---|---|
| Complete Bible reading | Available | ASV, KJV and OYCB open Yoruba edition; 66 books each; remembered book/chapter and translation; see [translation status](TRANSLATIONS.md) |
| Bible search | Available, basic | Text/phrase and passage aliases/ranges; first 60 text matches |
| Bookmarks/highlights/reflections | Available | Single highlight color; stored in this browser |
| Twice-through Bible journey | Implemented, pending release | 2,378 chapter marks, word-balanced portions, 364/312-day rhythms, catch-up and calendar export; [guide](TWICE-THROUGH-JOURNEY.md) |
| Text-derived practice and reflection | Implemented, pending release | Missing-word quizzes, progressive verse memory, daily journal and book milestones |
| Short Scripture reading plans | Available | Three optional plans; manual progress |
| Prayer journal | Available, basic | Create, answered toggle, delete |
| Theme and typography | Available | Light/dark and reader font-size slider |
| Device read-aloud | Available where supported | Synthetic device voice, verse highlighting, pause/resume, speed and sleep timer; not narrated audio |
| Offline Bible/app shell | Available after verified online preparation | Cache-first shell/text, full resource checks and repair; [offline scope and tests](OFFLINE.md); browser storage may be evicted |
| Mobile installation | Implemented PWA | Install button/prompt when offered, Android and iOS instructions, standalone manifest, PNG icons; real-device install validation still required |
| Live message recording | Implemented | Microphone permission, consent acknowledgement, pause/resume, chunked IndexedDB audio |
| Long recordings | No app-imposed time cap | Not unlimited: storage, battery, browser and OS remain limits |
| Live transcription | Implemented where supported | Opt-in browser SpeechRecognition; service/network/language dependent |
| Formatted transcripts | Implemented | Title, date, speaker, approximate timestamps, paragraphs; editable Markdown with preview |
| Audio/transcript export | Implemented | Audio, Markdown, plain text; large audio streaming download needs supported desktop browser |
| Interrupted-session recovery | Implemented for committed chunks | In-progress chunks/final seconds may be lost; verify recovered audio |
| Transcription of saved/imported audio | **Not connected** | Requires speech-to-text backend or a feasible on-device model |
| Sermon study workspace | Implemented | Personal summaries, references, takeaways, actions, timestamp bookmarks/jumps and Markdown export; [scope](SERMON-WORKSPACE.md) |
| AI cleanup/summary, speaker diarization | **Not connected** | Requires model/provider, quality controls and explicit consent |
| Translation switching / multilingual reading | Available, limited catalog | ASV, KJV, OYCB; requested NKJV/MSG/GNT/AMP/NLT/GW/ERV unavailable until permission is verified; side-by-side comparison implemented |
| Recorded Bible narration and background player | Planned | Licensed recordings and mobile background-playback testing |
| Cross-references, commentaries, lexicons, maps | Planned | Vetted, licensed/open content; study index |
| Custom plans/reminders/streaks | Planned | Scheduling, timezone and notification permission UX |
| Portable file backup | Implemented | Local JSON merge restore; optional audio; plaintext, not encrypted; see [Phase 1](PHASE1.md) |
| Study notebooks | Implemented | Local notes, folders, tags, search and verse links |
| Cloud sync | Deferred by user | Local-only for now; no accounts/backend |
| Shared plans, groups, churches | Planned | Social backend, privacy, moderation and reporting |
| Native app-store releases | Not built | Current deliverable is an installable web app |

## 3. Install on mobile

1. Open the deployed HTTPS app directly, **not inside an embedded preview frame**.
2. **Android / Chrome:** use Abide’s **Install app** button when the browser offers a prompt. Otherwise use Chrome’s menu → Install app / Add to Home screen.
3. **iPhone / iPad:** Safari → Share → Add to Home Screen → Add. If shown, enable Open as Web App.
4. **Desktop:** Chrome/Edge’s install affordance or application menu.
5. Open once online to cache the Bible and shell, then check offline reading before relying on it.

The installed app uses the same code; installation does not grant native unlimited/background microphone access. Installed and browser copies may use separate storage on some platforms. Export important content before changing browsing contexts or clearing data. Deploy at an HTTPS origin root (the current paths assume `/`).

Updates intentionally do not forcibly activate a replacement service worker during a recording; close old tabs/windows after saving to activate an update.

## 4. Record, transcribe and format a live message

1. Open **Messages**, set a title, optional speaker and recognition language.
2. Confirm that you have permission to record all relevant participants.
3. Optionally enable **Live transcription**. This is a separate consent choice: your browser may send speech to its own service. Abide does not upload the saved audio file.
4. Start recording and accept the microphone permission prompt.
5. Keep the app in the foreground and screen on. A screen wake lock is requested where supported, but is not guaranteed. You may navigate within Abide without unmounting the recorder; the header provides a return-to-recording indicator.
6. Pause/resume as needed. Stop & save flushes the recorder and queues the final storage operations.
7. Open the saved message, listen to the audio, correct the editable transcript and preview its formatting.
8. Save your edits. Download audio and Markdown/plain text for backup.

### What “properly formatted” means in this version

The app adds a document title, date, speaker, duration, transcript section, paragraph breaks and approximate recognition timestamps. It preserves recognized wording rather than inventing a summary, sermon points or quotations. Punctuation is determined by recognition and your edits; semantic rewriting is not implemented. Recognition can mishear names and Scripture references. Always compare important quotations against the recording and actual Bible text.

### Long-recording safeguards and limits

- MediaRecorder requests an audio data event every **10 seconds**. Events are not guaranteed on an exact schedule by browsers.
- Each event is committed in an IndexedDB transaction together with chunk count and byte metadata. The app does not retain the whole recording as an in-memory array while recording.
- A storage failure stops recording and displays a warning rather than silently discarding more data. The initial check rejects recording when the estimated remaining quota is below 20 MB.
- Final recognized phrases are stored; interim recognition text is provisional.
- Browser speech services may end sessions. The app attempts to restart while active, but gaps may occur. An error does not imply the separate audio recording has failed.
- Previously committed chunks survive a reload in normal persistent browser storage. A crash can lose the current unsaved chunk, interim words and recent duration metadata. This is recovery of a partial recording, not guaranteed lossless recovery.
- Desktop browsers supporting File System Access can stream a download chunk by chunk. Playback and other-browser exports build a Blob in memory and are blocked above **250 MB** to avoid unsafe memory usage; use supported desktop streaming export for larger files. There is no silent truncation.
- Clearing site data, private-mode cleanup, storage eviction, device shutdown and damaged containers can still lose content. Export frequently. Recording while the phone is locked, in another app, or during a call is **not guaranteed**.
- No server backups or encryption layer are provided. Do not record sensitive material on a shared device.

## 5. Required next phase for dependable long-message transcription

Browser live recognition alone is **not sufficient** for guaranteed complete transcripts of long sermons. Production-grade support should add:

The user selected **on-device/offline-first transcription** and **local-only storage**, with phased delivery. No downloadable ASR model is implemented yet. Next steps:

1. Validate a redistributable multilingual model and browser runtime, download size, memory usage and English/Yoruba accuracy on real phones.
2. Add explicit model download/removal, readiness and storage checks. Never call browser live recognition offline ASR.
3. Decode saved audio safely, segment with overlap, preserve timestamps and support cancellation/retry without overwriting manually corrected transcripts.
4. Keep source audio and verbatim text separate from optional generated summaries; validate quotations and disclose errors.
5. Test multi-hour recordings, interruptions, low memory and fully disconnected operation. Accounts, uploads and cloud sync are deferred.

## 6. Verification

Automated checks use a real Chromium MediaRecorder with a synthetic microphone and real IndexedDB. The external speech service is mocked with an explicit fixture, so tests establish the application wiring—not transcription accuracy or service availability.

Covered: consent gating; recording and committed chunk persistence; pause/resume; in-app navigation while recording; document formatting/edit/save/export; normal reload and offline playback; interrupted-session recovery; deletion; storage-failure handling; permission denial; mobile overflow; install instructions, manifest and icon URLs; existing Bible workflows.

Still required: actual Android/iOS install flow, real microphone and speech-provider accuracy, different accents/languages, multi-hour stress tests, locked-screen/phone-call behavior, screen readers, browser storage eviction and very-large-file export tests.
