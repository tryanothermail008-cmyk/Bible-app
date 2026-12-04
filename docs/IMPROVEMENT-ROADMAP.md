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
