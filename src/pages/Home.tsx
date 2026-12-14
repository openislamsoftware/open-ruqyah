import { content, getPassage } from '../lib/content'
import { countLabel, duaCollections } from './Duas'
import { load } from '../lib/storage'
import { SuggestLink } from '../components/Suggest'
import { ChevronRight, StarMark } from '../components/Icons'

// The basmalah on the opening page is the verified Qur'an text (1:1), not typed here.
const BASMALAH = getPassage('al-fatihah')?.ayahs[0]?.ar

export function Home() {
  const resume = load<string | null>('guide-step', null)
  const resumeIndex = resume ? content.guide.steps.findIndex((s) => s.id === resume) : -1
  return (
    <div class="page home">
      <section class="hero">
        <p class="masthead">
          <StarMark size={18} /> Open Ruqyah
        </p>
        {BASMALAH ? (
          <p class="arabic hero-arabic" lang="ar" dir="rtl">
            {BASMALAH}
          </p>
        ) : null}
        <h1>Perform ruqyah on yourself</h1>
        <p class="hero-sub">Ruqyah from the Qur'an and authentic Sunnah</p>
        <p class="lede">
          A step-by-step guide, the verses and supplications with their references, and short lessons on doing
          ruqyah the way the Prophet ﷺ taught. Free, works offline, no account.
        </p>
        <div class="hero-actions">
          <a class="btn btn-primary btn-lg" href={`#/guide/${content.guide.steps[0].id}`}>
            Start guided self-ruqyah
          </a>
          {resumeIndex > 0 ? (
            <a class="btn btn-quiet" href={`#/guide/${resume}`}>
              Resume at step {resumeIndex + 1} <ChevronRight size={14} />
            </a>
          ) : null}
        </div>
      </section>

      <p class="notice">
        <strong>Preview.</strong> Every reference has been checked against its source. Qualified scholars have not yet
        reviewed this content. Items show an amber badge until they have been reviewed.
      </p>

      <h2 class="section-title">Collections</h2>
      <div class="group">
        {content.collections
          .filter((c) => c.group === 'ruqyah')
          .map((c) => (
            <a class="group-row" href={`#/c/${c.id}`} key={c.id}>
              <span class="row-text">
                <h3>{c.title}</h3>
                {c.description ? <p class="muted">{c.description}</p> : null}
                <p class="row-meta">{countLabel(c)}</p>
              </span>
              <ChevronRight />
            </a>
          ))}
      </div>

      <h2 class="section-title">Duas</h2>
      <div class="group">
        <a class="group-row" href="#/duas">
          <span class="row-text">
            <h3>Duas for every day</h3>
            <p class="muted">
              Morning and evening, sleep, protection, illness, distress, forgiveness, prayer, travel and more, with
              search.
            </p>
            <p class="row-meta">{duaCollections().length} topics</p>
          </span>
          <ChevronRight />
        </a>
      </div>
      <SuggestLink page="home" label="Suggest a new collection or item" />
    </div>
  )
}
