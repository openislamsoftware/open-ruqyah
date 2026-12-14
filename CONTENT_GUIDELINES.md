# Content guidelines

The app's value depends on its content being authentic and accurately referenced. These rules
are enforced by review and, where possible, by `scripts/build-content.mjs` in CI.

## Methodology

Content follows the Qur'an and the authentic Sunnah as understood by reliable scholars. Where
something is a scholar's recommendation, not a text, the app says so and names the scholar
and the exact reference.

The app is for Muslims of every school, so it gives:

1. **Classical scholars first.** Rely on the compilers' own verdicts (al-Bukhari, Muslim,
   al-Tirmidhi), al-Hakim with al-Dhahabi, Ibn Hibban, al-Nawawi, Ibn Hajar and the classical
   commentators of each madhhab.
2. **Contemporary scholars from different traditions** alongside them: for example al-Albani,
   Ibn Baz and Ibn 'Uthaymin; Shu'ayb al-Arna'ut; Dar al-Ifta al-Misriyyah; and Deobandi
   scholars such as Saharanpuri, Anwar Shah Kashmiri and Gangohi, and Hanafi fatwa bodies. The app names the scholar and the work; it does not label anyone by school.
3. **Disagreement shown honestly.** If a recognised scholar grades a narration differently,
   include that opinion with the others rather than leaving it out.

## Qur'an

- **Never type Qur'an text.** Passages are references (`surah`, `from`, `to`). Arabic comes
  from the vendored Tanzil Uthmani text and the build checks its SHA-256.
- English meanings come from the vendored QuranEnc translation, unchanged.
- `basis: textual` means an authentic hadith names the passage for ruqyah or protection.
- `basis: general` means it is recited under the general ruling that the Qur'an is a cure
  (al-Isra 17:82). It must cite a named scholar with volume and page.
- `basis: quran` means the verse is shown for what it says: a supplication or a reminder in the
  Qur'an itself (for example Ayyub's "Harm has touched me" or "Allah is sufficient for us").
  It makes no claim that the verse is a named ruqyah or has a specific benefit, so it needs no
  outside evidence. If a hadith or a scholar names a benefit, use `textual` or `general` instead.

## Hadith and supplications

- **Authentic first, and anything else labelled.** Authentic narrations are graded `sahih`,
  `hasan` or `hasan-sahih`. The Duas page also carries supplications that are common in dua
  collections but are weak (`daif`), very weak (`daif-jiddan`), graded fabricated (`mawdu`), or
  have no known source (`unknown`). The app shows a warning on each of these, and on words
  that are not the Prophet's ﷺ (`said_by: { name, role: companion | successor | other }`).
  Weak gradings must be listed in `opinions` with links, like any other grading. This was the
  content owner's decision (December 2026); keep the guide and the ruqyah collections to
  authentic narrations.
- `grading.by` must name who graded it: the collection (al-Bukhari, Muslim) or a scholar with
  the work and number (for example, al-Albani, Sahih al-Jami' 1303).
- At least one source with collection and number. Prefer a link to the printed edition.
- `opinions` lists what individual scholars said, shown in the app under "What scholars said".
  Each entry has `scholar`, `died` (for example `852 AH`), `era` (`classical` or
  `contemporary`), `says` (the verdict or ruling in English), an optional short `quote` copied
  exactly from the page, `work`, `ref` and `url`. The link must open the page where the quote
  or verdict appears. A narration that is not in al-Bukhari or Muslim needs at least one
  classical opinion (checked by `npm test`). Rulings (`kind: scholar` evidence) use the same
  field for other scholars on the same point.
- **Copy Arabic** from the cited edition and compare with a second source. Record notable
  variant wordings in `notes`.
- **Repetition counts** only where the narration itself specifies them. A scholar's advice to
  repeat goes in `notes` with its reference.
- English renderings are the project's own (CC BY-SA 4.0). Do not paste translations from
  copyrighted books or websites.

## Lessons

- Every claim about a ruling cites the scholar, the work and the exact location.
- When a point is the project's own practical guidance, say so.
- Keep lessons short.

## Common questions

`content/faq.yaml` holds short answers to common questions. An answer may only repeat what the
app already says elsewhere (evidence entries, guide steps and lessons), with the same
citations, and must list the evidence entries it relies on. Disagreement among scholars is
stated as it is in the lesson it comes from. Links to other pages are checked when the content
is built.

## What the project does not accept

- Symptom checklists, "signs you are affected", or anything that diagnoses possession, sihr or
  the evil eye.
- Advice to stop medical or psychological treatment, or promises of cure.
- Methods involving communicating with, commanding or seeking help from jinn.
- Amulets, written charms, unknown words, or practices without an authentic basis.
- Raqi directories, adverts, or promotion of paid services.

The build also fails on a short list of diagnostic phrases (`DIAGNOSTIC_PHRASES` in
`scripts/build-content.mjs`). That list is a tripwire for reviewers, not a guarantee.

## Worked example: a supplication held back

"A'udhu bi kalimatillahit-tammati min ghadabihi wa 'iqabih..." (Abu Dawud 3893,
at-Tirmidhi 3528) is popular for disturbing dreams. At-Tirmidhi graded it hasan and al-Hakim
sahih, but other scholars have discussed a break in one chain. Until a qualified reviewer
rules on it, it should stay out of the app or be added with `review: { status: draft }`.
This is the review process doing its job.
