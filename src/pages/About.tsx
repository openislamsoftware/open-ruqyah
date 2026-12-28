import { content } from '../lib/content'
import { APP_VERSION, REPO_URL } from '../config'
import { SuggestLink } from '../components/Suggest'
import { ContactCard } from './Faq'
import { ChevronLeft, External } from '../components/Icons'

export const DISCLAIMER = [
  'Ruqyah is recitation and supplication: asking Allah alone for cure and protection with His words and the words the Prophet ﷺ taught.',
  'This app does not diagnose possession, sihr or the evil eye, and it makes no promise of cure.',
  'It does not replace medical or psychological care. Ruqyah and treatment go together: keep seeing your doctor and keep taking prescribed treatment.',
  'If you are in crisis or feel unsafe, contact your local emergency services.',
]

export function About() {
  const { tanzil, translation } = content.meta
  return (
    <div class="page">
      <a class="back" href="#/more">
        <ChevronLeft /> More
      </a>
      <header class="page-head">
        <h1>About</h1>
        <p class="lede">
          A free, open-source app for learning and performing ruqyah shar'iyyah on yourself, using the Qur'an and the
          authentic Sunnah. No ads, no tracking, no paid features, ever. Everything stays on your device. You only need an account if you want to ask a question in the app.
        </p>
      </header>

      <section class="sheet-card points">
        <h2>Please read</h2>
        <ul>
          {DISCLAIMER.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>

      <section class="sheet-card points">
        <h2>How content is checked</h2>
        <ul>
          <li>
            <strong>Qur'an text is never typed by hand.</strong> It is taken verbatim from a checksummed copy of the{' '}
            {tanzil.name} and checked automatically on every build.
          </li>
          <li>
            <strong>The ruqyah collections and the guide use only sahih or hasan narrations</strong>, each with a
            numbered reference and the scholar or collection that graded it. The Duas page also has a few that are weak,
            fabricated or without a known source, because they appear in common dua collections. Each one is clearly
            labelled.
          </li>
          <li>
            <strong>Every item is checked against its source.</strong> A contributor has matched the Arabic and the
            reference against the printed collection.
          </li>
          <li>
            <span class="badge badge-green">Reviewed</span> means a named, qualified scholar has also approved the item,
            with the date. Items without this badge have not been reviewed by a scholar yet.
          </li>
          <li>
            Passages marked <em>Named in authentic hadith</em> are specified by the Sunnah. Those marked{' '}
            <em>Recommended by scholars</em> are recited under the general ruling that the Qur'an is a cure, on the
            advice of the scholar cited.
          </li>
        </ul>
      </section>

      <section class="sheet-card points">
        <h2>Sources and licences</h2>
        <ul>
          <li>
            Qur'an text:{' '}
            <a href={tanzil.url} target="_blank" rel="noopener noreferrer">
              {tanzil.name} <External />
            </a>
            . Copyright © Tanzil Project, {tanzil.license}. Used verbatim; changing it is not allowed. Check for updates
            at tanzil.net.
          </li>
          <li>
            English meanings:{' '}
            <a href={translation.source} target="_blank" rel="noopener noreferrer">
              {translation.title} <External />
            </a>
            , version {translation.version}, from QuranEnc.com, retrieved {translation.retrieved}.
          </li>
          <li>
            Hadith Arabic: copied from the printed editions linked on each item (via al-Maktabah al-Shamilah). English
            renderings of hadith and supplications, the guide and the lessons are the project's own, licensed CC BY-SA
            4.0.
          </li>
          <li>
            Recitations: downloaded on request from{' '}
            <a href="https://everyayah.com" target="_blank" rel="noopener noreferrer">
              everyayah.com <External />
            </a>
            . Audio is not bundled or rehosted by this app.
          </li>
          <li>Arabic font: Amiri Quran by Khaled Hosny, SIL Open Font License 1.1.</li>
          <li>Latin serif font: Newsreader by Production Type, SIL Open Font License 1.1.</li>
          <li>App code: MIT licence.</li>
        </ul>
      </section>

      {content.reviewers.length ? (
        <section class="sheet-card points">
          <h2>Reviewers</h2>
          <ul>
            {content.reviewers.map((r) => (
              <li key={r.id}>
                <strong>{r.name}</strong>
                {r.credentials ? ` · ${r.credentials}` : ''}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p class="small muted">
          No scholar has reviewed this content yet. If you are qualified to review ruqyah content, please get in touch
          through the project page.
        </p>
      )}

      <p class="small muted">
        Version {APP_VERSION} ·{' '}
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          Source code <External />
        </a>
      </p>
      <ContactCard />
      <SuggestLink page="about" />
    </div>
  )
}
