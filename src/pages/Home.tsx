import { content, getItem } from '../lib/content'
import { load } from '../lib/storage'
import { SuggestLink } from '../components/Suggest'

export function Home() {
  const resume = load<string | null>('guide-step', null)
  const resumeIndex = resume ? content.guide.steps.findIndex((s) => s.id === resume) : -1
  return (
    <div class="page">
      <section class="hero card">
        <p class="eyebrow">Ruqyah from the Qur'an and authentic Sunnah</p>
        <h1>Perform ruqyah on yourself</h1>
        <p>
          A step-by-step guide, the verses and supplications with their references, and short lessons on doing
          ruqyah the way the Prophet ﷺ taught. Free, works offline, no account.
        </p>
        <div class="row">
          <a class="btn btn-primary" href={`#/guide/${content.guide.steps[0].id}`}>
            Start guided self-ruqyah
          </a>
          {resumeIndex > 0 ? (
            <a class="btn btn-ghost" href={`#/guide/${resume}`}>
              Resume at step {resumeIndex + 1}
            </a>
          ) : null}
        </div>
      </section>

      <p class="notice">
        <strong>Preview.</strong> Every reference has been checked against its source. Qualified scholars have not yet
        reviewed this content. Items show an amber badge until they have been reviewed.
      </p>

      <h2 class="section-title">Collections</h2>
      <div class="list">
        {content.collections.map((c) => {
          const kinds = c.items.map((i) => getItem(i)?.kind)
          const q = kinds.filter((k) => k === 'quran').length
          const d = kinds.filter((k) => k === 'dua').length
          return (
            <a class="card list-item" href={`#/c/${c.id}`} key={c.id}>
              <h3>{c.title}</h3>
              {c.description ? <p class="muted">{c.description}</p> : null}
              <p class="small muted">
                {[q ? `${q} Qur'an` : '', d ? `${d} supplication${d > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')}
              </p>
            </a>
          )
        })}
      </div>
      <SuggestLink page="home" label="Suggest a new collection or item" />
    </div>
  )
}
