import { useEffect } from 'preact/hooks'
import { content, getItem } from '../lib/content'
import { save } from '../lib/storage'
import { PassageView } from '../components/Passage'
import { DuaView } from '../components/Dua'
import { ReviewBadge } from '../components/Badges'
import { SuggestLink } from '../components/Suggest'
import { NotFound } from './NotFound'
import { ChevronLeft, ChevronRight } from '../components/Icons'

export function GuideIndex() {
  const g = content.guide
  return (
    <div class="page">
      <header class="page-head">
        <h1>{g.title}</h1>
        <p class="lede">{g.intro}</p>
      </header>
      <ol class="group steps-index">
        {g.steps.map((s, i) => (
          <li key={s.id}>
            <a class="group-row" href={`#/guide/${s.id}`}>
              <span class="step-no">{i + 1}</span>
              <span class="row-text">{s.title}</span>
              <ChevronRight />
            </a>
          </li>
        ))}
      </ol>
      <a class="btn btn-primary btn-lg wide" href={`#/guide/${g.steps[0].id}`}>
        Begin
      </a>
      <p class="center">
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
      <a class="back" href="#/guide">
        <ChevronLeft /> All steps
      </a>
      <div class="progress" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={i + 1}>
        {steps.map((x, j) => (
          <span class={`progress-seg${j <= i ? ' is-done' : ''}`} key={x.id} />
        ))}
      </div>
      <header class="page-head">
        <p class="step-count">
          Step {i + 1} of {steps.length}
        </p>
        <h1>{s.title}</h1>
        {s.repeat ? <p class="repeat-note">{s.repeat}</p> : null}
      </header>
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
          <a class="btn btn-quiet" href={`#/guide/${prev.id}`}>
            <ChevronLeft size={14} /> Previous
          </a>
        ) : (
          <span />
        )}
        {next ? (
          <a class="btn btn-primary" href={`#/guide/${next.id}`}>
            Next step <ChevronRight size={14} />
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
