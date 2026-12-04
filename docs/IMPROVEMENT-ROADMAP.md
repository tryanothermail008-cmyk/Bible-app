# Requested improvement programme

The user authorised all suggestions. This is a staged implementation, not a claim that the whole programme is shipped. Preserve local-only operation and do not publish private texts. No new cloud accounts, feeds or cloud AI are planned.

## Implemented in this increment
- Hymn favourites and recent history (30 most recent), saved locally.
- One ordered worship set with add/remove/reorder and previous/next hymn.
- Stanza presentation and print layout (prints the complete hymn).
- New hymn state validated, exported and merged during backup restore. Older backups remain supported; older app versions will reject new backups with hymn state, so update before restoring.
- Reduced-motion preference respected globally.
- Existing dedicated hymn reader retained. Presentation is an in-app stanza view, not a separate projector window.

## Pending implementation / validation
1. Daily-use polish: simpler/customisable home, dedicated commentary and private document reading screens, independent resume positions, font/spacing/width/high-contrast controls, broader accessibility audit.
2. Data safety: unified optional personal-document/audio backup, encryption, optional lock clearly distinct from encryption, interruption recovery, storage reporting, tested native export/share and durable upgrades. Existing portable audio limit remains 20 MB.
3. Study: unified local search across all stores with filters; parallel verse-aligned ASV/KJV/OYCB; linked/tagged notebook improvements; rights-verified dictionary, cross-references, book introductions, maps and resource packs.
4. Journey: weekly overview, time estimates, flexible rescheduling, read/review/listen distinctions, optional gentle reminders.
5. Hymns: supplied-number/first-line/author browsing, multiple named worship sets, separately licensed history. No music or modern arrangements without permission.
6. Messages: richer recording workflow, timestamp/verse-linked notes, recovery and device permissions, audio+notes export, speaker/church metadata and optional on-device ASR with model download/storage controls. Audit existing timestamp/playback/study features first rather than duplicate them.
7. Add-ons: spaced memorisation, recurring prayer/reflections/reminders, document import and bookmarks, optional offline resource packs, calendar integration improvements, personal devotional sessions.
8. Native: compile/sign/test actual Windows and Android packages, external-link privacy controls, encryption/key management, native share adapter, update persistence. Current kit is not a compiled installer; Android SDK/JDK and Windows testing are outstanding.

## Constraints and release gates
Private AMP/NKJV remain page-based until verse mapping is validated. Commentary must retain source/type labels. No promise of unlimited recording. App lock does not encrypt bundled material. Reference content requires provenance and licensing review. ASR needs supported hardware and model licence review. Every phase needs focused automated tests and relevant real-device testing. Public deployment is separate from private packaging; no private assets may be deployed.

## Second increment: encrypted backup files
- Added optional password-encrypted export and authenticated unlock before review/merge; plain JSON remains supported.
- Added crypto tests to CI and browser export/wrong-password/unlock checks.
- Scope excludes personal-library JSON, device-storage encryption and app lock. See ENCRYPTED-BACKUPS.md.
- Audit confirmed parallel Bible comparison, linked/tagged notebooks and audio+transcript backup already exist and are covered by test:phase1. Future work should improve these, not duplicate them.

## Third increment: unified local search
- Apps → Search everything covers selected Bible edition, hymns, commentary, saved verse notes, notebooks (including tags/folder), prayers, saved message transcripts and imported personal-library pages.
- All-term, case/accent-insensitive substring matching; category and Bible-edition filters. Search uses saved content only, not unsaved drafts or audio inference.
- Dedicated read-only result view, return-to-results focus, and chapter navigation for Bible-related results. Non-Bible results are read-only copies; edit in original sections.
- Explicit submission, asynchronous batches/cancellation, first 200 results with an explicit truncation label, and 20 results per page. Category filters avoid loading unrelated IndexedDB stores. All-category ordering is Bible first, so use category filters to find less common source types when capped.
- No persistent search index or network service; results live only in component memory. Large private libraries load into memory for searching; low-memory-device benchmarking is still pending. Rerun search after edits/imports to refresh results.
- Tests: test:search covers all source adapters, filters, Unicode folding, result caps and cancellation; test:study exercises offline mobile search, reader and return focus. Build and general browser regressions pass locally.

## Fourth increment: reading comfort and daily shortcuts
- Reading preferences now offer classic serif, sans-serif or device font; compact/comfortable/spacious line spacing; narrow/standard/wide maximum width; and higher contrast in light/dark appearance.
- Font/spacing apply to Bible verses (including comparison), hymn lyrics and search-result text. Hymn size remains controlled by its existing slider. Width controls cap the reading area rather than overflowing phones. This is not a full-app WCAG contrast certification.
- Focused Bible reading hides the surrounding navigation and status strip; sticky exit/preferences controls remain available, including access to an active recording. Escape exits focus when no modal is open. Focus mode is session-only, not a persisted preference.
- Home now has compact continue-reading, study-tools and prayer shortcuts before the existing journey. Existing dashboard content remains; full home customisation is pending.
- Mobile parallel reading stacks translations at widths below 600px with per-verse edition labels.
- Comfort fields persist in existing settings and are validated/restored through backups; old backups without these optional fields use defaults.
- Tests cover controls/persistence/computed verse spacing/focus navigation, malformed preference bounds, general browser regression and existing parallel-reading/backup flows. Real-device accessibility review remains pending.

## Fifth increment: dedicated commentary/private readers
- Commentary now opens from a searchable title list into a separate reading view, retaining AI-assisted source labels. Back preserves the query and restores selection focus.
- Personal library opens a hymn/PDF page into a separate reader; import/export/search controls are no longer mixed with the text. Previous/next entries remain available. Back retains the query and result page.
- Separate commentary and personal resume buttons remember last entries on this device. Personal resume checks collection title/count/bounds; replacing an imported collection resets its saved position. This is an entry/page position, not a precise scroll offset or content hash.
- Positions are validated in normal/encrypted backups and restored when “Also restore reading preferences and last position” is selected. Private texts remain separate exports.
- Shared font/spacing/width preferences apply to these readers. Full supplied private-library test (62 hymns, two PDF books), synthetic import test, commentary navigation and validation tests pass.

## Sixth increment: personal devotional sessions
- Apps → Devotional builder assembles a validated ASV/KJV/OYCB passage (up to 100 verses), optional hymn, user-written reflection and prayer into a preview.
- Save creates a normal linked notebook in “Devotional sessions”, so existing notebook editing, unified local search and plain/encrypted backups cover the saved session. No extra cloud store or generated advice. Saving a revised preview creates a new session; edit an existing notebook to update it in place.
- Plain Markdown download is available. The draft is memory-only and warns to save before leaving. A saved preview cannot accidentally be saved twice without returning to edit.
- Composition limits keep sessions within the established notebook backup schema. No reading progress is marked automatically.
- Automated tests cover composition/validation and offline mobile create→save→search; existing notebook/backup regressions pass.

## Remaining programme (not complete)
- Complete multi-store backup including personal library, streaming large audio, recovery and encrypted personal-document export.
- Memorisation with spaced review; richer recurring prayers/calendar reminders; weekly journey scheduling/time estimates/read-review-listen distinctions.
- Multiple named worship sets, hymn number/first-line/author browsing, licensed hymn history.
- Arbitrary document import and resource-pack management; licensed dictionaries/maps/book introductions/cross-references.
- Recording interruption recovery, enhanced metadata, native sharing, optional offline ASR.
- Customisable/simplified home, exact scroll restoration, fuller accessibility/security/performance review.
- App lock with honest security boundaries; native installer compilation/signing/device testing and durable update verification.
These are outstanding implementation tasks or explicit external release gates, not shipped features. The existence of a roadmap or build kit does not satisfy them.
