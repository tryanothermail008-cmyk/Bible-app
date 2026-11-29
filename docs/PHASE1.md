# Phase 1: local study and portable backups

Implemented in the workspace on 29 November 2026; not yet deployed. This is the first user-approved phase, not completion of the entire roadmap.

## Use the new features

- **Bible:** enter references such as `Jn 3:16–18` or `John 3:16–4:2`. Selected verses are highlighted and scrolled into view. Ranges are limited to ten chapters.
- **Comparison:** compare ASV, KJV and OYCB side by side by supplied verse number. Missing numbers are explicitly shown; alignment is not a scholarly harmonization of different versifications.
- **Saved → Study notebooks:** create, edit, search and delete notes with folders/tags. Link notes from a verse action. Drafts persist locally but are not included in backups.
- **Listen:** verse-by-verse highlighting, pause/resume/stop, speed and sleep timer. Playback stops at the chapter end. Offline playback requires a compatible installed local device voice; this is synthesized speech, not licensed narration.
- **Saved or preferences → Back up & restore:** download a JSON file or review and merge one. Preference restoration is opt-in. Stop recording and close other app tabs before restoring.

## Backup scope and safety

Backups contain saved verses/reflections, prayers, plan progress, notebooks, preferences and message transcripts, with optional recording audio. The total audio limit is 20 MiB and portable JSON files are limited to 40 MiB. Export larger recordings separately from Messages; they cannot be imported through this backup workflow. Without audio, message transcripts remain portable but playback cannot be restored from that file alone.

Files are **plaintext and unencrypted**. Keep them in a private location. There is no automatic cloud backup or account. Clearing site data can delete your only local copy.

Restore validates schema, identifiers, references, preference bounds and audio metadata before writing. Existing matching IDs/verse keys win; plan progress keeps the greater value. Re-importing does not overwrite existing message edits. A successful restore reloads the app. This is a merge workflow, not a replacement or universal migration tool. LocalStorage and IndexedDB cannot form a single crash-proof cross-store transaction; keep the original backup until you verify the restored content.

## Verification

`npm run build`, `test:data`, `test:unit`, `test:phase1`, `test:offline`, `test:messages`, `test:install`, `test:translations` and `test:browser` pass locally. Browser tests require the production preview on port 4173. GitHub Actions now runs these checks on pull requests and main pushes; a remote Actions run has not been verified here.

Phase 1 tests cover reference validation, malformed/prototype-key backups, duplicate IDs, audio base64/byte checks, comparison gaps, notebooks, mocked speech controls/sleep timer, and actual synthetic-microphone audio backed up and restored offline into a second browser profile. Re-import preserves existing transcript edits. Mock speech and Chromium device simulation do not certify real-device speech, installation, accessibility or multi-hour recording reliability.

## Remaining phases

- On-device saved-audio transcription: downloadable model/runtime, device feasibility and accuracy validation, timestamps and recovery.
- Expanded sermon tools and explicitly labeled optional summaries, with source preservation.
- Vetted open study resources, cross-references, original-language tools and maps.
- Custom plans, reminders and richer reading/listening workflows.
- Real-phone accessibility, installation and long-session reliability testing.

Accounts, sync and groups are deferred by the user's local-only decision. Additional copyrighted translations and narrated audio require verified redistribution rights. Browser live transcription remains optional and network-dependent; it is not the planned offline transcription engine.
