# Contributing

Jazakumullahu khayran for helping. This project is volunteer-run and will never be monetised.

## Ways to help

| You are... | Start here |
| --- | --- |
| Anyone with a correction or content idea | The in-app **Suggest** link, or a [content suggestion issue](../../issues/new?template=content-submission.yml) |
| A student of knowledge or scholar | [REVIEW_PROCESS.md](REVIEW_PROCESS.md) |
| A developer | Issues labelled `good first issue`, then this file |
| A designer | Issues labelled `design` |
| A translator | Issues labelled `translation` (Urdu, French, Indonesian and others are planned) |
| A tester | Install the app, use it offline, and report anything that breaks |

## Content changes, step by step

Every page in the app has a stable **page id**, shown in the address bar after `#/`, for
example `dua/hand-on-pain`, `quran/al-fatihah`, `guide/muawwidhat` or `learn/misconceptions`.
Suggestions are filed against that id so maintainers know exactly where they belong.

| Page id | File to edit |
| --- | --- |
| `quran/<id>` | `content/quran/passages.yaml` (entry with that `id`) |
| `dua/<id>` | `content/duas/<id>.yaml` |
| `c/<id>` | `content/collections.yaml` |
| `guide` and `guide/<step>` | `content/guide.yaml` |
| `learn/<slug>` | `content/library/<slug>.md` |
| `about` | `src/pages/About.tsx` |

### Worked example: adding a supplication to the "Illness and pain" collection

1. Someone files a content suggestion for page `c/illness` with the Arabic, the reference
   and the grading.
2. A maintainer opens the printed collection (for example via al-Maktabah al-Shamilah), copies
   the Arabic exactly, and creates `content/duas/<new-id>.yaml`:

   ```yaml
   id: new-id
   title: Short English title
   arabic: ...copied from the edition, never typed from memory...
   transliteration: ...
   translation: Our own English rendering.
   context: Who narrated it and when it is said.
   sources:
     - { collection: Sahih Muslim, number: "0000", url: "https://shamela.ws/book/711/..." }
   grading: { grade: sahih, by: "Muslim (in his Sahih)" }
   review: { status: source-checked }
   ```

3. They add `new-id` to the `illness` collection in `content/collections.yaml`.
4. `npm run check` validates it. CI does the same on the pull request.
5. The pull request links the issue (`Closes #123`). A content owner approves it; after a
   qualified reviewer signs off, a later PR sets `review: { status: scholar-reviewed, by:
   [reviewer-id], date: YYYY-MM-DD }`.

New entries can use `review: { status: draft }` to be merged without appearing in the app.

## Code changes

```sh
npm install
npm run dev
```

- Preact + TypeScript + Vite. No backend. Keep it that way: the app must work offline and
  must never require an account.
- Hash routes (`#/...`) and relative paths keep the build portable (GitHub Pages, any static
  host, a future Capacitor wrapper).
- Before opening a PR: `npm run build && npm test`.
- Keep the app small. New features should serve the brief: learning and performing ruqyah
  from authentic sources.

## Ground rules

- Be kind and patient. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Never add analytics, ads, trackers, sign-in, or third-party scripts.
- Never add symptom checklists or anything that diagnoses possession, sihr or the evil eye.
