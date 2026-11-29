# Browser installation and Beblia source review

Reviewed 29 November 2026.

## Mobile installation changes

The install button now stays visible as text on small screens and always opens a help panel, even when the browser never emits `beforeinstallprompt`.

- Browser/device detection selects instructions for iPhone/iPad, Samsung Internet, Firefox Android, Edge Android, other Android browsers, Safari Mac, desktop Chromium or unknown browsers.
- Users can manually select different instructions; user-agent detection is only a convenience, not a guarantee of capabilities.
- A native-install action is shown only after the browser actually offers `beforeinstallprompt`. Acceptance is reported as a request, not proof of completion; the `appinstalled` event confirms completion.
- iOS uses Share → Add to Home Screen. Supported third-party browsers can expose this on iOS 16.4+; older versions or missing actions are directed to Safari. No fake JavaScript-triggered iOS installation is offered.
- Android Firefox/Edge and some other browsers may create a browser-badged shortcut rather than a standalone WebAPK. The panel explains this distinction instead of promising identical installation on every browser.
- In-app/embedded browser and insecure-context warnings explain why install/microphone actions might be unavailable. A selectable app address and copy-link action let users open the site in a full browser.
- Older Safari media-query listener APIs are handled without crashing the install component.
- Keyboard focus is contained within the panel and restored on close.

Source: [MDN — Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), particularly the browser-support and install-prompt sections. Browser versions, OS versions and vendor UI can change; device testing remains necessary.

### Validation

`npm run test:install` checks eight browser user-agent profiles, desktop-mode iPad detection, legacy media-query listeners, fallback instructions without a prompt, a simulated native prompt and completion event, keyboard focus and mobile overflow. These run in Chromium with simulated profiles: **they are not proof of actual installation on Safari, Firefox or Samsung devices**.

The existing reader, translations and message-recording browser suites also pass. Service worker cache version advances to v4; existing sessions are not forcibly replaced during recording. After a production update, save any recording and close old app tabs/windows before reopening.

## Beblia review

Repository: https://github.com/Beblia/Holy-Bible-XML-Format

Pinned snapshot reviewed: `61622da8959f66266a977e50effd9534e9093384`.

The repository README says: “Use at your own discretion, no need to ask for permission, no warranty’s.” GitHub reports no recognized repository license, and the reviewed tree has no clearly named LICENSE/COPYING file. This does not prove the repository's contents are unauthorized; it also does not establish that the repository author may sublicense all publishers' complete Bible texts for redistribution by Abide.

### Requested editions and candidate files

| Requested edition | Candidate at reviewed revision | Finding |
|---|---|---|
| NKJV | `EnglishNKJBible.xml` | Root identifies “English NKJ 1982”, links to NKJV and explicitly credits copyright © 1982 Thomas Nelson |
| Amplified | `EnglishAmplifiedBible.xml` | Candidate exists; `EnglishAmplifiedClassicBible.xml` is a separate file, not silently interchangeable |
| Good News | `EnglishGNTBible.xml` | Candidate exists; full-text publisher permission not verified |
| GOD’S WORD | `EnglishGWBible.xml` | Candidate exists; full-text publisher permission not verified |
| NLT | `EnglishNLTBible.xml` | XML header identifies English NLT but does not itself establish redistribution rights or an exact modern revision |
| Easy-to-Read | `EnglishERVBible.xml` | Candidate exists; `EnglishEASYBible.xml` is separate and is not treated as ERV |
| The Message | No clearly named MSG/Message file found | Do not substitute `EnglishTLBible.xml` or The Passion; these are different works |
| Yoruba | `YorubaBible.xml`, `Yoruba2010Bible.xml`, `Yoruba2014Bible.xml` | Names alone do not identify the requested contemporary edition; retain the verified open OYCB already bundled |

Only the README, repository listing and selected XML metadata were reviewed; this is not a full textual/edition validation of all files. Inspected copyrighted XML files remain outside the project workspace; none are added to the app or deployed.

### Why the README is not sufficient for all translations

For example, Tyndale's published NLT permissions limit quotation and explain that permission for a specific use cannot simply be passed to another person. Bundling a complete offline Bible is not a limited quotation. [1](https://tyndalechristianresources.tyndale.com/permissions)

The next step is to obtain publisher authorization or evidence that the repository has sublicensing rights covering our app's complete-text/offline distribution. If that is verified for an edition, Beblia's XML can be considered as a technical input after validating edition identity, book order, chapter/verse numbering, gaps, duplicate verses and text integrity, while retaining all required attribution. No permission is fabricated or inferred from a public download link.

### What changed in Abide

The translation catalog now links to the six reviewed Beblia candidate files, pinned to the reviewed revision, and explains that they are not installed. MSG explicitly records that no clearly named candidate was found. Available texts remain ASV, KJV and OYCB. No requested translation is enabled under a false label.

## Release status

These changes are in the working branch. The currently deployed production build is unchanged until a new commit is merged and deployed.
