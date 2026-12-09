import { useEffect } from 'preact/hooks'
import { content, getItem } from '../lib/content'
import { save } from '../lib/storage'
import { PassageView } from '../components/Passage'
import { DuaView } from '../components/Dua'
import { EvidenceCard, ReviewBadge } from '../components/Badges'
import { SuggestLink } from '../components/Suggest'
import { NotFound } from './NotFound'
import { ChevronLeft, ChevronRight } from '../components/Icons'

type Steps = typeof content.guide

function StepsIndex({ g, base, top }: { g: Steps; base: string; top?: preact.ComponentChildren }) {
  return (
    <div class="page">
      <header class="page-head">
        <h1>{g.title}</h1>
        <p class="lede">{g.intro}</p>
      </header>
      {top}
      <ol class="group steps-index">
        {g.steps.map((s, i) => (
          <li key={s.id}>
            <a class="group-row" href={`${base}/${s.id}`}>
              <span class="step-no">{i + 1}</span>
              <span class="row-text">{s.title}</span>
              <ChevronRight />
            </a>
          </li>
        ))}
      </ol>
      <a class="btn btn-primary btn-lg wide" href={`${base}/${g.steps[0].id}`}>
        Begin
      </a>
      <p class="center">
        <ReviewBadge review={g.review} />
      </p>
      <SuggestLink page={base.slice(2)} />
    </div>
  )
}

function StepPage({ g, base, id, storeKey, backLabel }: { g: Steps; base: string; id: string; storeKey: string; backLabel: string }) {
  const steps = g.steps
  const i = steps.findIndex((s) => s.id === id)
  useEffect(() => {
    if (i >= 0) save(storeKey, id)
  }, [id])
  if (i < 0) return <NotFound />
  const s = steps[i]
  const prev = steps[i - 1]
  const next = steps[i + 1]
  return (
    <div class="page">
      <a class="back" href={base}>
        <ChevronLeft /> {backLabel}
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
      {s.evidence?.length ? (
        <section class="item-meta">
          <h3>Sources</h3>
          {s.evidence.map((e) => (
            <EvidenceCard id={e} key={e} />
          ))}
        </section>
      ) : null}
      <nav class="step-nav">
        {prev ? (
          <a class="btn btn-quiet" href={`${base}/${prev.id}`}>
            <ChevronLeft size={14} /> Previous
          </a>
        ) : (
          <span />
        )}
        {next ? (
          <a class="btn btn-primary" href={`${base}/${next.id}`}>
            Next step <ChevronRight size={14} />
          </a>
        ) : (
          <a class="btn btn-primary" href="#/" onClick={() => save(storeKey, null)}>
            Finish
          </a>
        )}
      </nav>
      <SuggestLink page={`${base.slice(2)}/${s.id}`} />
    </div>
  )
}

export function GuideIndex() {
  return (
    <StepsIndex
      g={content.guide}
      base="#/guide"
      top={
        <nav class="group" aria-label="Programme">
          <a class="group-row" href="#/programme">
            <span class="row-text">
              <h3>{content.programme.title}</h3>
              <p class="muted">{content.programme.summary}</p>
            </span>
            <ChevronRight />
          </a>
        </nav>
      }
    />
  )
}

export const GuideStep = ({ id }: { id: string }) => (
  <StepPage g={content.guide} base="#/guide" id={id} storeKey="guide-step" backLabel="All steps" />
)

export const ProgrammeIndex = () => <StepsIndex g={content.programme} base="#/programme" />

export const ProgrammeStep = ({ id }: { id: string }) => (
  <StepPage g={content.programme} base="#/programme" id={id} storeKey="programme-step" backLabel="Programme" />
)
