# Optional reference library

Apps → Reference library provides nine independently downloadable, integrity-checked resource packs. Selection/list and reading views are separate. Searches run locally within the open pack, on explicit submission. Display is plain React text, never untrusted HTML. This is not a new AI-generated commentary collection.

## Imported source coverage
- Matthew Henry: 65 source book files, 5,344 nonempty entries; partial electronic source, not a complete verified print edition.
- Adam Clarke: 57 source book files, 14,194 entries; partial.
- Barnes NT: 27 source files, 7,437 entries.
- Wesley: 64 source book files, 18,130 entries; partial.
- Easton: 3,963 entries. Upstream comparison notes missing final Zuzims entry.
- Smith: 4,560 entries. Upstream comparison notes missing final Zuzim, The entry.
- Nave: 5,322 topics, retained source subtopic/reference wording. Abbreviated continuation references are retained literally; no inferred verse links.
- Strong's Greek/Hebrew: counts and source hashes in src/reference-catalog.json. These are dictionaries, not a complete concordance or word-to-verse mapping. Open Scriptures digital edition is CC-BY-SA, not a blanket public-domain digital adaptation.

TSK and historical ISBE currently have clearly labelled online source links only. Their verified import is still outstanding. Nine packs plus two links is NOT completion of the request to install all eleven resources.

## Provenance and terms
Pinned Open Christian Data source a09bef70799ca6bea6199e48fa4bd14c1d723a06 and Open Scriptures source 0acd2f251c2d35ff8db2dece4e0593979d3ac223. Source repository software licences are not treated as blanket text licences. Extracted historical text fields only; no upstream code or inferred OSIS reference mappings copied. Preserve public/reference-packs/NOTICES.txt and each Strong's notice, also embedded in every relevant pack for offline display. Source metadata may conflict with newer publication notices; both scope and source qualifications are retained. Historical public-domain status is territorial and these sources are not independent rights/accuracy certification.

Data is deterministic gzip under .pack extension (avoids automatic HTTP gzip content decoding). Each catalog record pins exact compressed byte count and SHA-256. Download verifies bytes/hash, decompresses and validates entry count/types before caching. Pack persistence uses reference-packs-v1 Cache Storage, separately from core abide-* caches. Removing packs leaves user notes unchanged. Browser storage eviction/clearing can remove packs; re-download when needed. Packs are not in personal backups.

Only one opened pack is held in React memory. Search is memoized on submitted term; very large resources may pause slower phones. Real-device low-memory benchmarks remain pending. Requires Web Crypto, Cache Storage and DecompressionStream (modern secure-context browser). Failures display an error rather than an installed badge. No download-size guarantee for the entire app: core Bible assets still download as before, while reference packs are optional (about 26 MiB combined compressed).

## Rebuild
1. python3 scripts/prepare-reference-packs.py (pinned GitHub source via gh, ignored .cache inputs)
2. python3 scripts/prepare-strongs-packs.py
3. python3 scripts/finalize-reference-notices.py
Keep the reviewed NOTICES.txt and Strong's notices. Re-review source changes instead of updating revisions blindly.

Tests: test:resources checks all nine payloads/counts/hashes/notices; test:study downloads Greek, finds G26, opens a dedicated reader, returns, reopens offline and removes the pack. Existing general browser and offline tests remain applicable. No exhaustive comparison to historical printed editions is claimed.
