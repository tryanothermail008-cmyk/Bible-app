# Personal calendar and reminders

Open Calendar from Today or Apps. Month/date navigation, daily agenda, personal events, prayer/reading/devotional categories, daily/weekly repetition, notes, ASV passage links, series editing/deletion and ICS export work locally after the initial app download. Calendar entries and notification preference are included in normal/encrypted Abide backups (`abide-calendar`); browser permission and reminder-delivery history are device-local and not backed up.

The agenda overlays the original twice-through journey schedule and its chapter completion marks. It does not mark readings completed and does not present the adaptive catch-up schedule as the original plan. Catch-up remains in Plans. Calendar events do not yet attach existing prayer records, notebook records or audio recordings: their notes/passages are independent.

## Honest notification guarantees

- User must enable notifications. With permission, the app uses the registered service worker's `showNotification`; no push subscription, server, account or network request is required for delivery.
- A 15-second check runs while the page is running; visibility changes trigger another check. It runs on all app screens, not only Calendar. Due events from today are delivered on reopening; earlier days are not replayed. Same-day occurrence IDs are saved locally, with Web Locks serialising concurrent tabs where supported.
- In-app reminders remain available when system permission is denied/unavailable. Titles may appear on the device lock screen; notes are not included in system notifications.
- This is **not an OS background scheduler**. Closing/suspending the web app, browser timer throttling, Do Not Disturb, battery settings and browser support can delay/prevent delivery. A service worker is not a continuously running timer. No guaranteed closed-app online/offline alarm is claimed.
- Import the exported `.ics` into a device calendar for device-managed reminders while Abide is closed. Files include local floating start times, daily/weekly RRULE and DISPLAY VALARM. Check imported alarm settings: calendar apps differ. Export is a copy, not sync; changes/deletions in Abide do not update an imported copy. Reimports may duplicate entries. Events have a default 30-minute exported duration.
- iOS system web notifications require a supported OS and Home Screen installation; permission/settings remain browser/device-specific. Test on real devices before relying on reminders.
- Native scheduled notifications for the future APK/EXE are not implemented by this web feature.

## Verification

`npm run test:calendar` covers validation, recurring date arithmetic, due times, ICS alarms/escaping, backup validation, mobile event CRUD, passage navigation, offline reload, persisted events, duplicate suppression, and actual Chromium service-worker notifications with the network connected/disconnected. Automated browser tests are not certification of Android/iOS/Windows OS alarm behaviour.
