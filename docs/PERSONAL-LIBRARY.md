# Device-local personal library

The user selected device-local importing rather than publishing the supplied books.

## Import

1. Download the separately delivered `abide-personal-library.json` file to your device.
2. Open the deployed Abide site directly, not in an embedded preview. Save active recordings and close old tabs to receive the update.
3. Choose **HYMN → Personal library → Import personal library file** and select that JSON.
4. Choose **All imported hymns**, **Amplified Bible — supplied PDF** or **NKJV — supplied PDF**. Search locally; open a result. Bible entries also support PDF page jumps and previous/next pages.
5. Wait for offline readiness before relying on disconnected use. Import once per browser/device.

## Contents and boundaries

The prepared private file includes all 62 hymns identified by the uploaded hymnal's table of contents. Each section retains its extracted lyrics, source history, Scripture quotations and footer. Every title is matched to exactly one starting page and sections extend to the next title, preserving continuation pages. The cover/contents are not hymn entries. Source assertions and commentary are not independently verified.

Bible texts retain all 2,505 Amplified and 5,646 NKJV PDF pages. Four Amplified pages had no extractable text and are explicitly shown as empty; nothing is invented. PDF extraction preserves layout artifacts and ligatures. It is **not** validated book/chapter/verse conversion and does not enable these editions in the main Bible picker, concordance, comparison, quizzes or reading journey. Search matches within a hymn or PDF page, not across page boundaries. Check the original PDFs when accuracy matters.

Open-source conversion uses pypdf 7.2.0. `scripts/prepare-personal-library.py` prepares the JSON from uploaded hymn PDF and prior raw Bible extraction. No remote API is called by the importer. No imported text is added to Git, public assets, the service-worker cache or the deployment. The import file remains in ignored `private-imports/` and is delivered separately to its owner.

## Storage and privacy

IndexedDB database `abide-personal-library` stores one collection. Import validates before an atomic replacement. Maximum file size 25 MiB; maximum 1,000 hymns and 10 books of 10,000 pages each, with field length limits. Arbitrary extra JSON fields are discarded. Text renders as text, not HTML.

This is device-local storage, not encrypted/private-user authentication: anyone with access to the same browser profile can read it. Clearing browser data, eviction or private-mode cleanup can delete it. The public app remains public; **your imported copies are not uploaded**. No third-party embeds or analytics were added.

Personal texts are **not included in normal Abide backup**. Use **Export personal library**, and keep the original import file. Removal only deletes this collection and does not alter reading progress or journals. No cross-device sync or persistent reading-position feature is claimed.

## Tests

The personal-library browser test runs offline for import, search, page navigation, export roundtrip, reload persistence, malformed-file rejection (existing data retained), deletion and mobile overflow. It was run both with a synthetic public fixture and the full private 62-hymn/two-Bible file. CI uses only the synthetic fixture; private text is never committed as test data. Existing study, reader, offline and journey tests pass locally. Earlier remote CI failures and real-device performance validation remain separate concerns.
