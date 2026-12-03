> Superseded scope: see [Public Apps](PUBLIC-APPS.md). The current catalog has 62 uploaded hymn texts and public commentary; the six-hymn description below records the initial release.

# HYMN, concordance and documentary guide

## Delivered scope

Open **HYMN** in desktop or horizontally scrollable mobile navigation. Its three views are HYMN, Concordance and Documentary. These optional activities support the reading habit but do not mark chapters complete.

### HYMN

Six curated English text variants: Amazing Grace, Abide with Me, Rock of Ages, What a Friend We Have in Jesus, It Is Well with My Soul, and Be Thou My Vision. Search title, author, theme or lyric words, filter by theme, adjust text size, download plain text with attribution, and open a suggested Bible chapter. Search and texts work offline after app preparation.

This is a **starter collection, not all Christian hymns**. No universal catalog across all traditions, languages, versions and rights holders has been imported. Wider discovery is linked to Hymnary. Additional collections require source/rights review and text comparison before bundling. No copyrighted modern worship songs, recordings, scores or arrangements are included.

Sources inspected:
- https://largeprintmaker.com/large-print-hymns/ — source for the first five text variants; names historic authors/publication dates and public-domain US status. These named authors died more than 70 years ago. Stanza selections are as supplied there, not claims of a definitive complete original. It Is Well includes that source's three stanzas and refrain, rather than silently supplementing it from another edition.
- https://hymnary.org/hymn/LUYH2013/859 — source for Be Thou My Vision, explicitly marks words public domain while separately protecting the musical arrangement; only the words are used.
- https://hymnary.org/text/amazing_grace_how_sweet_the_sound and https://hymnary.org/text/holy_holy_holy_lord_god_almighty_early — reviewed authorship/catalog entries. Holy, Holy, Holy is not yet included because its exact text variant was not fully reviewed in this increment.

Historical text rights do not license a modern recording, translation, revision, arrangement or website design. Source prose, music files and artwork are not copied. Suggested Scripture connections are editorial thematic links, not proof that hymn lyrics quote the Bible verbatim.

### Concordance

Scans the actual stored ASV/KJV/OYCB verse texts. One word per search, optional book filter, total occurrences and verse count, 30 verses per page with access to every result, direct navigation/highlighting in the selected edition. Repeated occurrences within a verse are counted separately. Empty verse slots are not substituted with another edition.

Whole-word Unicode token matching is case- and accent-insensitive; internal apostrophes are retained. Accent folding can combine distinct Yoruba words, and this is disclosed. This is a **translation-word concordance**, not a Strong's concordance, lexicon, interlinear, morphological search or theological definition tool. The scan is synchronous after explicit submission; very low-powered-device performance should be measured before claiming universal support.

### Documentary / video discovery

- PBS FRONTLINE: From Jesus to Christ: The First Christians, official publisher page https://www.pbs.org/wgbh/frontline/documentary/showsreligion/ (redirected from the searched legacy URL). Publisher lists two parts, 1h51m and 1h53m. Labeled historical-critical; interpretations may differ from users' traditions.
- BibleProject: https://bibleproject.com/videos/all/ — official library, separately labeled animated Bible education, **not a documentary**.

Titles, brief original descriptions, publisher links and reflection prompts only. No downloaded videos, embeds, autoplay, thumbnails or third-party network requests until a user follows a link. The guide remains visible offline; playback requires internet and may have region/access restrictions. The PBS page returned a video-player error during source inspection, so actual playback is not certified. No video reproduction permission or affiliation is claimed.

## Verification and release status

`npm run test:study` checks hymn search, downloads, single-word matching and counts, Yoruba accent folding, offline mobile rendering, concordance pagination/verse highlighting, documentary filtering and publisher URL. Existing reader and translation browser suites pass and the production build succeeds. Content is compiled into the main bundle and covered by the existing content-hashed offline cache.

No persistent personal state or new backup schema is added. Lyrics/catalog expansion, sung audio, hymn favorites, scholarly original-language concordance and broader documentary curation remain future work. These changes are pending deployment; existing remote CI failure still requires investigation separately.
