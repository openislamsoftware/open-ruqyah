# Roadmap

## v0.1 (this release): preview

- Installable offline PWA: Ruqyah collections, guided self-ruqyah, lessons, settings.
- 10 Qur'an passages (Tanzil text, QuranEnc meanings), 9 supplications, 3 lessons.
- Every reference source-checked against the printed edition; review badges throughout.
- Optional per-ayah audio (2 reciters), downloaded on request and played offline.
- Content suggestions from any page, drafted offline, sent as a GitHub issue, email, or share.
- Content validation, Tanzil checksum and content tests in CI; deploys to GitHub Pages.

## Next

1. **Scholarly review.** Recruit qualified reviewers; move items from `source-checked` to `scholar-reviewed` (green badge).
2. **Content owner sign-off** on the guide and the three lessons.
3. **Audio permission.** Get written permission from the recitation source, or switch to a
   source with a clear licence; consider recordings of the Prophetic supplications.
4. **More languages.** Urdu, Arabic UI, French, Indonesian, Bengali (content fields are ready
   to become language maps).
5. **Android and iOS store builds** by wrapping `dist/` with Capacitor (hash routes and relative
   paths already make this a small step).

## Deliberately not planned

Accounts, cloud sync, ads, analytics, streaks, notifications, symptom checkers, raqi
directories.
