# Public Apps tab

Navigation now uses **Apps** (replacing HYMN as the navigation label). HYMN remains a tool inside it, alongside Concordance, Commentary, Documentary and the explicitly separate Personal library.

## Public resources

- All 62 hymn lyrics from the user-supplied `all-hymns.pdf` are bundled as text at the user's explicit request for public access. Search title, attribution or lyric words, adjust type size, download text and open a source Scripture connection. No import is required.
- The extraction takes each hymn's Verse 1 through the boundary before History. It preserves supplied stanza/refrain ordering, excluding the supplied modern history prose and Scripture quotations. Attribution, source reference and original source URL accompany each entry. Source author/year metadata is not independently certified. No audio, score or arrangement is copied.
- The source labels these hymns public domain; this is not a verified worldwide legal clearance, particularly for translations, variants or works with authors who died more recently. No claim of comprehensive international redistribution rights is made. Public inclusion is a transformation of user-provided text at the owner's direction, not an independently licensed publisher collection. A territorial rights review remains advisable before promoting a broad public release.
- One hymn cites Ecclesiasticus, outside the app's 66-book Bible. The source reference remains visible without a broken/mislabeled Bible jump. Other source chapter connections are validated against the stored Bible.
- Concordance remains an offline translation-word index for ASV/KJV/OYCB, not Strong's or an original-language lexicon.
- Commentary adds six original AI-assisted editorial notes (Genesis 1, Psalm 23, Luke 10, Ephesians 2, Philippians 4, 1 Corinthians 13). They are labeled as introductory interpretation, not Scripture, a named scholar's work, or a complete commentary. Each includes a reflection prompt and Bible navigation. Human theological review remains recommended.
- Documentary retains publisher links and internet requirements.

## Private resources remain private

Amplified/NKJV PDF text is still solely device-imported via Personal library. No personal JSON, uploaded Bible text or browser data is included in this release. The normal translation picker and journey are unchanged.

## Verification

Production build and study, reader, personal-library and offline tests pass locally. Study tests check 62 unique catalog entries, lyric/history boundaries, all public hymn cards in a fresh offline profile, a hymn beyond the former six, commentary search and navigation, concordance, downloads and mobile layout. No authentication or personal import is performed in the public-access test. The existing remote CI issue has not been diagnosed by these local results.
