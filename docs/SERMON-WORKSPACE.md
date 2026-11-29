# Sermon workspace — phase 2 increment

Implemented and deployed 29 November 2026.

## Use

Open a saved message in **Messages**. Under **Study this message**, add a personal summary, Scripture references to verify, key takeaways and action steps. Press **Save study notes**. These are your own words, not an AI-generated summary and not part of the original recognized transcript.

Add a bookmark with a label and a time in seconds, or load audio and use its current playback position. Press a bookmark timestamp to seek; press the audio player's Play button to listen. Recognized phrases also offer approximate timestamp jumps. Browser audio containers may have limited seek support until loaded. No word-level alignment is claimed.

Notes are stored with the recording in IndexedDB. Switching messages or starting a recording warns about unsaved study edits. A browser-close warning is requested, but mobile browsers do not guarantee it. Save frequently. Deleting the recording deletes its study notes. Export study notes as Markdown independently; portable JSON backups also include saved study fields and bookmarks. Existing-ID merge rules apply: imports do not overwrite existing messages or their study notes.

Limits: 30,000 characters per study field, 500 bookmarks per message, 200 characters per bookmark label. Timestamps must fall within the recording's saved duration. Transcript-only backup restoration retains bookmarks but cannot restore absent audio.

## Saved-message discovery

The library searches titles, speakers, saved transcript text, original recognition phrases, study fields and bookmark labels. Every query word must match somewhere in the saved text; case and accents are ignored. Filters select messages with audio, study content or interrupted status. Sort by newest, oldest, title or longest duration. Search is local, works offline and does not transcribe or search audio. Unsaved text is not indexed until saved. Filtering does not close the currently selected editor.

## Verification

Unit checks cover field types, timestamp bounds, duplicate IDs, study export labeling and backup roundtrip. Browser tests create study notes and bookmarks alongside a synthetic-microphone recording, restore them into another profile while offline, and invoke a playback jump. Existing message, offline, translation, installation, reader and data suites pass. One run hit an unrelated notebook-navigation timing failure; the subsequent full browser sequence passed. Real audio seek precision, real phone behavior and multi-hour sessions still need device testing.

## On-device transcription research and boundary

Reviewed upstream https://github.com/huggingface/transformers.js via GitHub API: the repository license is Apache-2.0, and its README describes browser ASR through ONNX Runtime. This is a runtime candidate, not model redistribution approval or evidence of English/Yoruba accuracy. Model weights and tokenizer/processor assets need their own pinned versions, license review and integrity checks.

The environment's outbound allowlist excludes the usual Hugging Face model host. No model weights were fetched and no actual ASR inference was tested. No runtime dependency or misleading download/transcribe button has been added. Model feasibility remains a separate unfinished part of phase 2.

Before releasing offline ASR:

- Verify rights and hashes of the chosen multilingual model and host permitted assets on a controlled origin; do not add large model weights to Git.
- Run inference in a worker with locally hosted runtime/WASM assets, explicit download/removal, quota handling, cancellation and offline readiness independent of core Bible readiness.
- Decode complete recordings (MediaRecorder timeslices are not necessarily independent audio files), resample, bound memory and checkpoint chunked jobs.
- Preserve the original audio, live recognized phrases and user-corrected transcript. Present new ASR output for review rather than silently overwriting it.
- Test cold offline reload, interrupted downloads, low-memory phones, long sessions and English/Yoruba accuracy. Do not equate a mocked browser test with speech accuracy.

The app still has only optional browser live recognition, which may use a network service. It does not yet transcribe saved recordings offline. No accounts, uploads, cloud transcription, automatic summaries or speaker diarization were added.
