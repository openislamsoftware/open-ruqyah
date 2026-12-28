# Design decisions

Decisions made for the first release, and why they suit the brief: free, offline first, no sign-in, small, and grounded in authentic sources.

| Decision | Choice |
|---|---|
| Platform | Static installable PWA, Vite + Preact + TypeScript + vite-plugin-pwa, hash routes, relative paths so a Capacitor wrap stays trivial later |
| Hosting | GitHub Pages via Actions, no backend, no analytics, no cookies |
| Content format | YAML per item + Markdown articles; build script validates and emits one `content.json` |
| Qur'an Arabic | Never typed. Vendored Tanzil Uthmani 1.1 with SHA-256 checked in CI; passages are references resolved at build |
| Translation | QuranEnc `english_rwwad` (clear republication terms), vendored per surah, version shown in About |
| Hadith | Arabic copied from primary collections, verified against Shamela; each item links the printed page; project-written English |
| Grading gate | Schema accepts only `sahih`/`hasan` with a named grader; at least one numbered source |
| Review status | `draft` (excluded from build) / `source-checked` (no badge) / `scholar-reviewed` (green, needs reviewer id + date) |
| First collection | Only passages with a cited basis: textual (Fatihah, Ayat al-Kursi, 2:285-286, 112-114) + those Ibn Baz names (7:117-119, 10:79-82, 20:65-69, 109). About 10 sahih/hasan duas |
| Audio | everyayah.com per-ayah MP3s, downloaded only on user request, never rehosted; Cache Storage; play from cached Blob (avoids Safari range issues offline); `storage.persist()` |
| Screens | 4 tabs: Ruqyah (collections), Guide (stepper), Learn, More (settings, downloads, contribute, about) |
| Submission | Every page has a stable page id and a "Suggest" link -> in-app form (works offline, drafts saved locally) -> GitHub Issue Form prefilled with page id, or Copy/Share the text (email if a project inbox is configured). Maintainers PR into `content/`; CODEOWNERS on `content/**` |
| Safety | First-run notice to acknowledge; disclaimer on guide start/end; source chip + review badge on every item; content lint tripwire for diagnostic phrases; no symptom checker |
| Licences | Code MIT; original content CC BY-SA 4.0; Tanzil/QuranEnc/font terms in SOURCES.md |
| Deferred | Store packaging (Capacitor), more languages, audio for supplications, more lessons |
