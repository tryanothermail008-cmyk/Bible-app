# Translation requirements, sources and delivery status

Updated 29 November 2026.

**Beblia review:** Candidate XML files were found for six unavailable editions, but publisher redistribution permission remains unverified. See [the pinned-source audit](INSTALLATION-AND-BEBLIA.md). These candidates are linked in the catalog, not installed.

## Confirmed requirements

The user requested NKJV, KJV, MESSAGE, THE WORD, GOODNEWS, AMPLIFIED, YORUBA, NLT, God's word and easy to read. They clarified:

- **THE WORD = GOD’S WORD (GW)**: one entry, not two translations.
- **Yoruba = YCB**, the contemporary edition.
- Prefer **open-source/openly licensed sources**, rather than configuring a paid provider.

Open-source application code does not imply that the Bible text embedded in a repository is openly licensed. Only verified distributable text is bundled. No unavailable edition is silently replaced with ASV or KJV.

## Status in the application

| Request | Edition | Current status |
|---|---|---|
| NKJV | New King James Version | Listed as requested; no verified open full-text redistribution permission; not readable in this build |
| KJV | King James Version | Available: complete 66-book text; 31,102 verse entries |
| MESSAGE | The Message (MSG) | Listed as requested; not bundled without verified permission |
| THE WORD / God's word | GOD’S WORD (GW) | One requested catalog entry; not bundled without verified permission |
| GOODNEWS | Good News Translation (GNT) | Listed as requested; not bundled without verified permission |
| AMPLIFIED | Amplified Bible (AMP) | Listed as requested; not bundled without verified permission |
| YORUBA / YCB | Open Yoruba Contemporary Bible (OYCB) | The openly licensed **open edition** is available; clearly labeled OYCB, not silently claimed to be an identical copy of every separately distributed YCB edition |
| NLT | New Living Translation | Listed as requested; not bundled without verified permission |
| easy to read | Easy-to-Read Version (ERV) | Listed as requested; not bundled without verified permission |
| Existing edition | American Standard Version (ASV) | Retained; existing notes remain associated with ASV |

Unavailable entries explain why and have no Read button. This is **partial delivery of the exact requested catalog**, not a claim that all requested translations are present. A future approved edition needs its own verified text, attribution, distribution/offline permissions and validation—not just a new dropdown label.

## Reader behavior

- Click the translation abbreviation in the Bible toolbar, or **Reading preferences → Choose Bible translation**.
- Available choices: ASV, KJV and OYCB. Selected edition persists between sessions.
- Navigation and reading plans preserve book/chapter when changing edition. OYCB book names are Yoruba; search also accepts the English book names.
- Search uses the selected edition. Yoruba search ignores combining accents/tone marks, so `Olorun fe araye` can find `Ọlọ́run fẹ́ aráyé` without altering the displayed text.
- Verse numbers are preserved. If an edition omits a verse, its slot explicitly says the text is not supplied; it cannot be bookmarked and no other translation is inserted.
- Saved verse keys are edition-specific. New saves include their displayed text and edition. Existing legacy saves without an edition are interpreted as ASV. Reopening/editing a saved verse returns to its original edition.
- Shared text includes edition credit; OYCB shares include attribution and the CC BY-SA link.
- Device speech uses the selected language. Yoruba read-aloud is refused with an explanation if no Yoruba voice is available, rather than deliberately reading Yoruba with an English voice.
- All three bundles and the Yoruba notice are cached for offline use after an online load. Raw text bundles total roughly 14 MB; initial loading and caching may transfer them more than once. No remote Bible API is needed at runtime.

## KJV provenance

Source data: [Scrollmapper Bible databases](https://github.com/scrollmapper/bible_databases), revision `59b18c5af5845728c275d5b7178ad0d024172b1f`, file `formats/json/KJV.json`.

Source title: `KJV: King James Version (1769) with Strongs Numbers and Morphology and CatchWords`. The supplied JSON verse strings are imported as plain text; the app does not claim to provide Strong’s or morphology tooling.

The importer retains verse wording and book/chapter/verse order while converting to compact arrays. Repository attribution is preserved in `docs/DATA-LICENSE.txt`.

KJV is public domain in the United States. Territorial rights, notably UK Crown rights, must be checked before distribution in affected jurisdictions. This is not a worldwide legal clearance statement. Publisher/distributor reference consulted: https://www.biblegateway.com/versions/King-James-Version-KJV-Bible/ .

Bundled file: `public/kjv.json`.
SHA-256: `ac883f2b3d8dafeaba457ec7c5682dfff50de81e614ac0af3f2a74971641b4b5`.

## Yoruba provenance and license

Publisher source: https://www.open.bible/bibles/biblica-open-yoruba-contemporary-bible-2017

Official distribution and detailed terms: https://ebible.org/Scriptures/details.php?id=yor

The official pages identify **Biblica® Open Yoruba Contemporary Bible™**, copyright © 2009, 2017 Biblica, Inc., under **Creative Commons Attribution-ShareAlike 4.0 International**. This explicitly permits adaptation and redistribution subject to the license conditions and publisher trademark conditions.

The sandbox's source-download network is restricted, so a GitHub snapshot of the openly licensed text was used:

- Repository: https://github.com/OlacodesLA/yoruba_bible_json
- Revision: `709ff520b3a2ac758e557c57244be0eb1c4f5ad8`
- Data directory: `yoruba-bible/`, 66 book JSON files.
- That snapshot identifies translation `yor_bib`, links to the official eBible license page, and records its origin as `https://bible.helloao.org/api/yor_bib/`.
- Only the Bible data are reused, not the repository's downloader code. Redistribution relies on the original text's CC BY-SA terms, not an assumed code license.

### Adaptations and attribution

The importer converts structured chapter content to plain verse text. It preserves book names, verse numbers and diacritics. It removes headings, footnotes/note markers and presentation styling, and inserts spaces/newlines between structured text segments. There is no machine translation, substitution of another Yoruba Bible, or generated missing Scripture.

The app's derived title omits the Biblica trademark and identifies changes. Original-work copyright/trademark notices and source attribution are retained in **`public/licenses/oycb.txt`**, linked from the reader and translation catalog and cached offline. The adapted Yoruba dataset remains **CC BY-SA 4.0**. This notice does not relicense unrelated app code or the other Bible editions.

Bundled file: `public/oycb.json`.
SHA-256: `437bee6ea44a1b781ff80833052195e2d023510a2777882aaa1dac77e7181ee6`.

Coverage verified against the snapshot metadata: **66 books, 1,189 chapters, 31,087 supplied verse entries**. Some verses are absent by edition; the app preserves numbered gaps. The source has 15 verses in 3 John, unlike the 14-verse KJV layout; it is not truncated to match KJV.

### Rejected candidate

The `BibleNLP/ebible` Yoruba parallel corpus was investigated but not bundled. Its reference alignment did not supply several ordinary expected references (for example Genesis 31:55), while the structured source did. That candidate was rejected rather than filling gaps with other Bible text or assuming line position equals a reliable displayed verse number.

### Reproducing the data conversion

Download the pinned KJV JSON and extract the pinned Yoruba snapshot outside the repository, then run:

```sh
python3 scripts/import-open-translations.py /path/to/KJV.json /path/to/yoruba_bible_json
npm run test:data
```

The adapter uses only Python's standard library and aborts on unknown structured verse components, unexpected book/chapter order or mismatched source counts.

## Validation and remaining work

Automated tests cover available-edition switching, actual known wording, Yoruba diacritics, source counts, numbered gaps, persisted preference, translation-isolated annotations, legacy ASV notes, opening a saved edition, Yoruba search without tone marks, unavailable catalog labels, mobile overflow and offline switching.

No exhaustive human proofreading or publisher certification has been performed. Native Yoruba readers should review typography, search and selected passages. Licensed modern-edition integration and side-by-side comparison are not implemented.

For the remaining seven editions, obtain explicit open redistribution terms or authorized publisher/provider access. A free-to-read website, a public GitHub file, or a limited quotation permission does not by itself permit bundling an entire copyrighted translation for offline use.
