# Mobile Bible apps: research and implementation brief

Research date: 29 November 2026. Project: **Abide**.

**Implementation update:** This report records the initial research/build. See the [current feature matrix and Messages guide](FEATURE-MATRIX.md) for the expanded competitor outline, installable PWA, recording/transcription additions, testing and remaining dependencies.

## Recommendation

**YouVersion is my recommended primary benchmark for everyday reading and habit-building.** This is a product-design recommendation, not an independently measured ranking. Choose **Olive Tree** as the study-without-losing-your-place reference, **Logos** for advanced library/original-language research, and **Blue Letter Bible** for accessible word-study tools.

No one app is best for every reader. Denomination/canon, language, audio needs, offline access, accessibility, and budget can change the recommendation. Abide currently uses an English 66-book Bible; that is an initial scope choice, not a claim that all Christian traditions share that canon.

## Evidence and limits

This is a public-documentation review of official product pages, not a physical-device test, proprietary source inspection, or exhaustive inventory of every version/platform. No APKs, accounts, premium libraries, or private endpoints were accessed. Website feature claims do not establish implementation details. Counts and pricing can change. Broad commercial comparison articles returned conflicting claims about YouVersion subscriptions and offline audio; those claims were excluded.

Sources consulted:

1. [YouVersion official Bible App page](https://www.youversion.com/bible-app): free access; reading/listening; offline access; highlighting, bookmarks, notes, comparison; plans and community/church features. The captured page repeats some feature bullets, so it cannot substantiate every detailed prayer/social workflow.
2. [Olive Tree official homepage](https://www.olivetree.com/): offline resources; exact/smart search; book/range filters; original-language searches; reading plans, reminders and cross-device continuation; Resource Guide; cross-references, commentaries, maps and parallel view.
3. [Logos official mobile page](https://www.logos.com/bible-app): highlights, notes, plans, commentaries; split panes, tabs, Greek/Hebrew meanings; custom plans; Passage Guide and synced library. Free download does not mean every resource or feature is free.
4. [Blue Letter Bible Android](https://www.blueletterbible.org/android/): original-language lexicons, interlinear, dictionaries, Treasury of Scripture Knowledge, commentaries, notebooks, tags/folders, highlights, font/line-height controls, parallel Bibles. [1](https://www.blueletterbible.org/android/)
5. [BLB iOS FAQ](https://www.blueletterbible.org/iPhone/faq.cfm): verse → Interlinear/Concordance → Strong’s number → lexical information; some parsing requires network access and is translation-dependent. [2](https://www.blueletterbible.org/iPhone/faq.cfm)
6. [BLB iOS features](https://www.blueletterbible.org/iPhone/whatsin.cfm): bundled/downloadable translations, split-screen readings, bookmarks, history, plans; network-dependent study resources. [3](https://www.blueletterbible.org/iPhone/whatsin.cfm)
7. [World English Bible official publisher](https://worldenglish.bible/): public-domain text, edition and canon distinctions. Considered for a future translation; not bundled here.
8. [Scrollmapper Bible databases](https://github.com/scrollmapper/bible_databases): ASV JSON data source. Repository revision observed: `59b18c5af5845728c275d5b7178ad0d024172b1f`. Repository MIT notice retained in `DATA-LICENSE.txt`. Only the public-domain 1901 ASV was imported; a repository license is not permission to redistribute every modern translation a repository might contain.

## Feature map and how the apps work for readers

“Not established” means not substantiated by the sources reviewed, not absent.

| Capability | YouVersion | Olive Tree | Logos | BLB |
|---|---|---|---|---|
| Core reading | Daily reading/listening and many versions | Reader plus library tools | Reader plus linked study library | Bible reader plus verse tools |
| Translations | Compare versions | Parallel view | Library/pane-based reading | Parallel Bible views |
| Offline | Advertised; verify per resource/audio license | Downloaded resources | Not fully established by reviewed mobile page | Downloadable translations; some study needs internet |
| Annotations | Notes, bookmarks, highlights | Detail not fully audited | Notes and highlights | Notes/notebooks, tags/folders, highlights |
| Search | Detailed behavior not audited | Exact, smart, book/range, Greek/Hebrew | Detailed behavior not audited here | Word studies and searches |
| Plans | Plan ecosystem and community emphasis | Short/topical/full Bible, reminders, audio, preferred translation | Preset and custom reading plans | Daily reading plans |
| Audio | Advertised; catalog-specific coverage | Audio Bible resources, audio plans | Not established on reviewed page | Not fully audited here |
| Deep study | Not primary focus of reviewed page | Passage-linked Resource Guide | Passage Guide, commentaries, original languages | Lexicons, interlinear, dictionaries, commentaries |
| Multi-resource navigation | Version comparison | Parallel view | Split pane and tabs | Split/parallel views |
| Sync | Not technically audited | Reading continuation across devices | Synced library | Not established here |
| Community | Church profiles, posts, events, plans, sharing | Not established here | Social sharing | Not established here |
| Business model | Official page describes completely free | Free app; resource store | Free app; paid full experience/resources | Free app per Android page |

### Main interaction loops

**YouVersion-inspired daily loop:** enter from a daily touchpoint → read/listen → engage with a verse → save/share/reflect → continue a plan → return tomorrow. Community features can make this a shared habit rather than a solitary reading task.

**Olive Tree study loop:** open a passage → consult Resource Guide → see relevant material from the reader’s library → open commentary/cross-reference/map → retain the passage context through parallel viewing. The valuable design principle is contextual discovery, not simply a large store catalog.

**Logos study loop:** read → select a word or passage → open a definition or guide → consult another resource in a pane/tab → capture notes → continue on another device. Resource availability depends on the user’s library and entitlements.

**BLB word-study loop:** select a verse → open interlinear/concordance → choose a Strong’s number → examine lexical definitions, usage and concordance → return to the passage. Some tools need online access. [2](https://www.blueletterbible.org/iPhone/faq.cfm)

These are synthesized product workflows, not claims about undocumented internal APIs or storage.

## Open-source evaluation

- **Scrollmapper/bible_databases — selected for data, not application code.** Structured books/chapters/verses fit offline reading and search. ASV content is public-domain. Import retained all 66 books and 31,102 verse entries, validated counts and basic known passages. No exhaustive textual comparison against a publisher edition has been performed.
- **thiagobodruk/bible — evaluated, not used.** The examined WEB JSON had conspicuous spacing and embedded annotation artifacts in Genesis 1. Also, a multi-translation repository cannot establish redistribution rights for every translation. Do not import its catalog wholesale.
- **morluto/rea — previously installed.** Useful when we have an authorized local artifact to inspect. No proprietary Bible-app artifact was supplied, so reverse engineering a private app was neither necessary nor performed. Public documentation and source data were more appropriate for this task.

## What has actually been built

Abide is an original responsive React/Vite web application, not a native iOS/Android release or clone of a competitor.

| Area | Implemented behavior | Limitations |
|---|---|---|
| Today | Scripture card, continue reading, plan entry, prayer and read-aloud entry points | Scripture card is a curated fixed Psalm excerpt, not a rotating publisher feed |
| Reader | All 66 ASV books; chapter selectors; previous/next across book boundaries; remembered reading position | One translation; no extra/deuterocanonical books yet |
| Search | Case-insensitive word/phrase search across Bible; exact full book references such as John 3:16 | First 60 results shown; no stemming, semantic search, reference ranges, or verse auto-scroll |
| Verse actions | Bookmark, highlight, reflection, share/copy | One highlight color; share support depends on browser |
| Saved | Open saved chapter, edit reflection, remove saved entry | Device-local, not account sync |
| Plans | Three original Scripture-only plans: peace (7 readings), John (21), Proverbs (31); start/read/mark complete | Completion is manual; no reminders or calendar schedule; no copied devotional content |
| Prayer | Create, mark answered/unanswered, delete | Browser-local storage; no encryption or cloud backup; no prayer edit UI |
| Appearance | Light/dark, adjustable Bible font size, responsive navigation | Formal assistive-technology audit pending |
| Audio | Device-generated speech for current chapter; stop control | Not licensed recorded narration; OS/browser voices and offline availability vary |
| Offline | Service worker caches shell, Bible, and fetched same-origin assets; manifest included | First successful online visit required; offline reload tested in Chromium, not every mobile browser |
| Privacy | No app accounts, tracking SDKs, or backend data submission | Browser storage can be cleared, unavailable or full; avoid sensitive journals on shared devices |

## Proposed production architecture (not all implemented)

- **Content:** canonical book IDs, versioned translation bundles, license metadata per translation, checksum and textual validation, canon configuration. Use publisher-authorized translation APIs/packages; do not scrape proprietary Bible text.
- **Offline data:** IndexedDB for verse indexes, downloaded content, notes, plan progress and an outbox. Current prototype uses an in-memory Bible and localStorage for personal data.
- **Sync:** optional authenticated account with stable IDs, timestamps and conflict resolution; encrypted transport; export/delete account controls. Keep reading usable without login.
- **Search:** client-side index for local translations, book/testament filters; separate licensed cross-reference and original-language datasets. Never label a heuristic as authoritative theology.
- **Audio:** licensed recording manifests and download quotas; playback position, speed, sleep timer and background playback. Device speech must remain labeled separately.
- **Plans:** date-based assignments, timezone handling, gentle reminders, recoverable progress and optional group discussion with moderation.
- **Native distribution:** evaluate Capacitor after browser usability validation. Test Android/iOS screen readers, background audio, safe areas, offline eviction, updates and store policies.

## Prioritized roadmap

### Next: reliability and control
1. Export/import personal data; storage quota/error reporting and backup guidance.
2. Split the prototype into reader, search, annotations, prayer, plan and storage modules.
3. Accessibility audit: contrast, keyboard-only reading, screen-reader verse labels, touch targets; test VoiceOver/TalkBack.
4. Translation importer with pinned provenance/checksum, schema validation and known-text regression suite.
5. Offline install/readiness UX and update notification; avoid losing an in-progress note on navigation.

### Then: reading and listening depth
6. Add properly licensed modern translations and version comparison.
7. Search filters, reference parsing/ranges, jump-to-verse and text highlighting of matches.
8. Recorded narration, pause/resume, speed, sleep timer, background playback and optional downloads.
9. Flexible plans, schedule/reminders, history, favorites and optional non-punitive reading goals.
10. Cross-references, book introductions and openly licensed study material; distinguish Scripture, editorial notes and user reflections.

### Later: community and advanced study
11. Opt-in accounts, cross-device sync and privacy/security review.
12. Shared plans, groups, church discovery and prayer sharing only with explicit audience controls, moderation/reporting and data deletion.
13. Licensed lexicons/interlinear and passage-linked study resources; do not auto-generate scholarly claims as though verified.
14. Yoruba, Igbo, Hausa and other language support after publisher permissions, language review and search/font testing. Language selection should be user-controlled, not inferred from location.
15. Canon selection and edition-specific book ordering for readers from different traditions.

## Acceptance and verification

- Production build completes.
- Dataset checks: 66 books, 1,189 chapters, 31,102 verse entries; known Genesis opening.
- Browser smoke test exercises chapter navigation, reference search, saved highlights/notes, reload persistence, plans, prayer create/answer/delete, theme toggle, 390px viewport overflow and offline reload.
- Live preview runs the production build on port 4173.
- Not tested: real iPhone/Android hardware, speech output quality, native sharing, screen readers, interrupted downloads, storage exhaustion, private browsing or multi-device sync (not implemented).

“Full feature parity” with these mature apps is not claimed. This iteration establishes a useful local-first foundation and a documented path to the larger product.
