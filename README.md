# Open Ruqyah

A free, open-source app for learning and performing **ruqyah shar'iyyah** on yourself, using
the Qur'an and the authentic Sunnah.

**Use it:** https://openislamsoftware.github.io/open-ruqyah/ (on a phone, add it to your home screen to install it)

- **Free forever.** No ads, subscriptions, premium features, tracking or analytics. An account is only needed to ask a question in the app.
- **Offline first.** After the first visit, everything works without internet. Recitation
  audio is optional and is downloaded only when you ask.
- **Referenced.** Every passage and supplication shows its source, its grading and who graded
  it. Qur'an text is never typed by hand.
- **Honest about review.** Every item has been checked against its source. Items a named, qualified
  scholar has also reviewed show a green badge, and the About page says what is still unreviewed.
- **Not a diagnosis tool.** No symptom checklists, no claims of possession, sihr or evil eye,
  and a clear message to keep seeing your doctor.

## What's inside

| Tab | What it does |
| --- | --- |
| **Ruqyah** | Collections: core ruqyah, illness and pain, daily protection, a longer ruqyah (with sections for sihr, the evil eye, the jinn and seeking refuge) and daily worship. Arabic, English meaning, transliteration, repetition counters, sources, optional audio. |
| **Duas** | Supplications from the Qur'an and authentic Sunnah by topic (morning and evening, sleep, protection, illness, distress, forgiveness, prayer, travel and more), with search. Weak narrations and Companions' words are included with a clear label. Reached from the Ruqyah tab. |
| **Guide** | Eight steps for performing ruqyah on yourself, from intention to the closing advice. Remembers where you stopped. |
| **Learn** | Short lessons: what ruqyah shar'iyyah is, ruqyah and medical care, misconceptions and warning signs. |
| **More** | Text size, translation and theme settings; audio downloads; suggest content; sources and licences. |

Every page has a **"Suggest a correction or addition"** link that opens a form already set to
that page. Suggestions can be drafted offline and sent as a GitHub issue, by email, or copied
and shared.

## Run it

Requirements: Node.js 20 or later.

```sh
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm test           # content tests (run after `npm run content` or a build)
```

`npm run dev` and `npm run build` first run `scripts/build-content.mjs`, which validates
everything in `content/` and fails on any error.

### Install on a phone

Open the site in your phone's browser and choose **Add to Home Screen** (iOS Safari) or
**Install app** (Android Chrome). It then opens like a normal app and works offline.

## How the project is organised

```
content/            all religious content (YAML and Markdown): edit here
  quran/passages.yaml   Qur'an passages, as references only (surah + ayah range)
  duas/*.yaml           one file per supplication
  evidence.yaml         hadith and scholarly statements cited by passages and lessons
  collections.yaml      the collections on the Ruqyah tab and the Duas page
  guide.yaml            the guided self-ruqyah steps
  library/*.md          lessons
  reciters.yaml         optional audio sources
  reviewers.yaml        people qualified to sign off content
vendor/             untouched third-party sources (Tanzil text, QuranEnc translation)
scripts/            fetch-sources.mjs (update vendor/), build-content.mjs (validate + build)
src/                the Preact app
tests/              content tests
```

## Contributing

You do not need to be a programmer to help.

- **Content and corrections:** use the in-app *Suggest* link, or open a
  [content suggestion](../../issues/new?template=content-submission.yml).
- **Scholarly review:** if you are qualified to review ruqyah content, see
  [REVIEW_PROCESS.md](REVIEW_PROCESS.md).
- **Code, design, translation, testing:** see [CONTRIBUTING.md](CONTRIBUTING.md).

Please read [CONTENT_GUIDELINES.md](CONTENT_GUIDELINES.md) before proposing religious content.

## Sources and licences

- App code: [MIT](LICENSE).
- Original content (guide, lessons, English renderings of hadith and supplications):
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Qur'an text: Tanzil Project, CC BY 3.0, verbatim. English meanings: QuranEnc (Rowwad
  Translation Center). Font: Amiri Quran, SIL OFL 1.1. Details in [SOURCES.md](SOURCES.md).

## Status

**Preview (v0.1).** Every reference has been checked against its source, but no qualified
scholar has reviewed the content yet. See [docs/ROADMAP.md](docs/ROADMAP.md).

May Allah accept it from everyone who contributes, and make it a sadaqah jariyah.
