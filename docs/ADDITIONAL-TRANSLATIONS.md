# Additional translations and verse picker

## Added
BSB, Darby (source labelled 1889), YLT (1898). Pinned Scrollmapper revision 59b18c5af5845728c275d5b7178ad0d024172b1f, formats/json/{BSB,Darby,YLT}.json. Converter: scripts/import-additional-translations.py, input files under ignored .cache/translation-sources. Each output has 66 books, canonical ordering, and 1189 chapters. Source verse numbering retained with empty slots for omissions. Structural validation is not a complete scholarly/textual proofread.

BSB publisher public-domain declaration: https://berean.bible/licensing.htm (30 April 2023).
Historical Darby/YLT public-domain catalogue: https://ebible.org/Scriptures/copyright.php. Territory-specific rights still require review for redistribution, especially modern revisions/annotations. Source attribution and edition caveats: public/licenses/additional-translations.txt.

All available editions now feed Bible loading, comparison, backup translation validation, journey selection, devotional and local-search selectors. Existing ASV fallback retained. Service worker includes the three new texts and their notices, increasing initial offline download size. Existing exported backups remain supported; older app releases cannot restore newly added translation IDs.

Verse selector beside Book/Chapter builds its options from the actual chapter. It scrolls to/highlights the selected verse, resets on chapter selection and disables missing verses. If comparison is active it switches to single-edition reading to show the verse target.

## Not bundled yet — explicit outstanding work
- WEB classic, WEB Updated, WEB British, WMB: inspected JSON from thiagobodruk/bible revision 4c8b8a4a7bd75fee381e1b55523b152191d6a1a5 contains footnote fragments inside Genesis 1:1 (e.g. `God " (Elohim). created`). Reject these candidates rather than silently modify or ship corrupt text. Obtain clean numbered publisher USFM/USX and verify conversion. Public-domain permissions are not the blocker here.
- Douay–Rheims: inspected candidate has 66 books, so not a complete Catholic canon. Needs canon-aware app support and a complete verified historical source.
- Open English Bible: partial OT. Current whole-Bible journey assumes 66 complete books; implement explicit partial availability first, never fill gaps with another translation.
- Free Bible Version: eBible metadata says CC BY-SA 4.0 while older front matter says CC BY-ND 4.0. Resolve exact edition permissions with authoritative provenance before adapting/distributing.

The user requested all candidates. This increment is partial, not completion of that request. No private AMP/NKJV texts were included.
