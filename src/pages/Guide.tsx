import { useEffect } from 'preact/hooks'
import { content, getItem } from '../lib/content'
import { save } from '../lib/storage'
import { PassageView } from '../components/Passage'
import { DuaView } from '../components/Dua'
import { ReviewBadge } from '../components/Badges'
import { SuggestLink } from '../components/Suggest'
import { NotFound } from './NotFound'

export function GuideIndex() {
  const g = content.guide
  return (
    <div class="page">
      <h1>{g.title}</h1>
      <p>{g.intro}</p>
      <ol class="steps-index">
        {g.steps.map((s, i) => (
          <li key={s.id}>
            <a href={`#/guide/${s.id}`}>
              <span class="step-no">{i + 1}</span> {s.title}
            </a>
          </li>
        ))}
      </ol>
      <a class="btn btn-primary" href={`#/guide/${g.steps[0].id}`}>
        Begin
      </a>
      <p>
        <ReviewBadge review={g.review} />
      </p>
      <SuggestLink page="guide" />
    </div>
  )
}

export function GuideStep({ id }: { id: string }) {
  const steps = content.guide.steps
  const i = steps.findIndex((s) => s.id === id)
  useEffect(() => {
    if (i >= 0) save('guide-step', id)
  }, [id])
  if (i < 0) return <NotFound />
  const s = steps[i]
  const prev = steps[i - 1]
  const next = steps[i + 1]
  return (
    <div class="page">
      <a class="back" href="#/guide">← All steps</a>
      <div class="progress" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={i + 1}>
        <div class="progress-bar" style={{ width: `${((i + 1) / steps.length) * 100}%` }} />
      </div>
      <p class="eyebrow">
        Step {i + 1} of {steps.length}
      </p>
      <h1>{s.title}</h1>
      {s.repeat ? <p class="repeat-note">{s.repeat}</p> : null}
      <div class="prose" dangerouslySetInnerHTML={{ __html: s.html }} />
      <div class="stack">
        {s.items.map((itemId) => {
          const it = getItem(itemId)
          if (!it) return null
          return it.kind === 'quran' ? (
            <PassageView p={it.item} compact key={itemId} />
          ) : (
            <DuaView d={it.item} compact key={itemId} />
          )
        })}
      </div>
      <nav class="step-nav">
        {prev ? (
          <a class="btn btn-ghost" href={`#/guide/${prev.id}`}>
            ← Previous
          </a>
        ) : (
          <span />
        )}
        {next ? (
          <a class="btn btn-primary" href={`#/guide/${next.id}`}>
            Next step →
          </a>
        ) : (
          <a class="btn btn-primary" href="#/" onClick={() => save('guide-step', null)}>
            Finish
          </a>
        )}
      </nav>
      <SuggestLink page={`guide/${s.id}`} />
    </div>
  )
}
