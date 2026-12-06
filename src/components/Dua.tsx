import { useState } from 'preact/hooks'
import type { Dua, DuaPart } from '../lib/content'
import { useSettings } from '../lib/storage'
import { ReviewBadge, SourceChip, SourceList } from './Badges'

function Counter({ target }: { target: number }) {
  const [n, setN] = useState(0)
  const done = n >= target
  return (
    <button
      class={`btn counter-btn${done ? ' counter-done' : ''}`}
      onClick={() => setN(done ? 0 : n + 1)}
      aria-label={done ? 'Done. Tap to reset the counter' : `Count a recitation, ${n} of ${target} so far`}
    >
      {done ? `✓ ${target} / ${target} · tap to reset` : `Tap to count · ${n} / ${target}`}
    </button>
  )
}

function Part({ part, showTranslation }: { part: DuaPart; showTranslation: boolean }) {
  const settings = useSettings()
  return (
    <div class="dua-part">
      <p class="arabic" lang="ar" dir="rtl" style={{ fontSize: `${settings.arabicSize}rem` }}>
        {part.arabic}
      </p>
      {settings.showTransliteration && part.transliteration ? <p class="translit">{part.transliteration}</p> : null}
      {showTranslation ? <p class="translation">{part.translation}</p> : null}
      {part.repeat && part.repeat > 1 ? <Counter target={part.repeat} /> : null}
    </div>
  )
}

export function DuaView({ d, compact = false }: { d: Dua; compact?: boolean }) {
  const settings = useSettings()
  const parts: DuaPart[] = d.parts ?? [
    { arabic: d.arabic ?? '', transliteration: d.transliteration, translation: d.translation, repeat: d.repeat },
  ]
  return (
    <article class="card dua">
      <header class="item-head">
        <p class="eyebrow">
          Sunnah · <SourceChip sources={d.sources} grading={d.grading} />
        </p>
        <h2>{compact ? <a href={`#/dua/${d.id}`}>{d.title}</a> : d.title}</h2>
      </header>
      {d.instructions ? <p class="instructions">{d.instructions}</p> : null}
      {parts.map((part, i) => (
        <Part part={part} showTranslation={settings.showTranslation} key={i} />
      ))}
      {compact ? (
        <a class="more-link small" href={`#/dua/${d.id}`}>
          Source and context →
        </a>
      ) : (
        <>
          <section class="item-meta">
            <h3>Where it comes from</h3>
            <p>{d.context}</p>
            <SourceList sources={d.sources} grading={d.grading} />
            {d.notes ? <p class="muted small">{d.notes}</p> : null}
          </section>
          <p>
            <ReviewBadge review={d.review} />
          </p>
        </>
      )}
    </article>
  )
}
