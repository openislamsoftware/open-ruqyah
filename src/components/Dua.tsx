import { useState } from 'preact/hooks'
import { caution, type Dua, type DuaPart } from '../lib/content'
import { useSettings } from '../lib/storage'
import { Opinions, ReviewBadge, SourceChip, SourceList } from './Badges'
import { Check, ChevronRight } from './Icons'

const RING = 2 * Math.PI * 19

function Counter({ target }: { target: number }) {
  const [n, setN] = useState(0)
  const done = n >= target
  const tap = () => {
    const next = done ? 0 : n + 1
    setN(next)
    // A light tick on phones that support it; a longer one on the last count.
    try {
      navigator.vibrate?.(next >= target ? [12, 60, 24] : 8)
    } catch {
      /* not supported */
    }
  }
  return (
    <button
      class={`counter${done ? ' counter-done' : ''}`}
      onClick={tap}
      aria-label={done ? 'Done. Tap to reset the counter' : `Count a recitation, ${n} of ${target} so far`}
    >
      <span class="counter-ring">
        <svg viewBox="0 0 44 44" aria-hidden="true" focusable="false">
          <circle class="counter-track" cx="22" cy="22" r="19" />
          <circle
            class="counter-fill"
            cx="22"
            cy="22"
            r="19"
            stroke-dasharray={RING}
            stroke-dashoffset={RING * (1 - Math.min(n, target) / target)}
          />
        </svg>
        <span class="counter-n" key={n}>
          {done ? <Check size={20} /> : n}
        </span>
      </span>
      <span class="counter-text">
        <span class="counter-title">{done ? 'Done' : 'Tap to count'}</span>
        <span class="counter-sub">{done ? `${target} / ${target} · tap to reset` : `${n} / ${target}`}</span>
      </span>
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
    <article class="sheet-card dua">
      <header class="item-head">
        <p class="item-ref">
          {d.said_by ? d.said_by.name : 'Sunnah'} <SourceChip sources={d.sources} grading={d.grading} />
        </p>
        <h2>{compact ? <a href={`#/dua/${d.id}`}>{d.title}</a> : d.title}</h2>
      </header>
      {caution(d) ? <p class="caution">{caution(d)}</p> : null}
      {d.instructions ? <p class="instructions">{d.instructions}</p> : null}
      {parts.map((part, i) => (
        <Part part={part} showTranslation={settings.showTranslation} key={i} />
      ))}
      {compact ? (
        <a class="more-link" href={`#/dua/${d.id}`}>
          Source and context <ChevronRight size={14} />
        </a>
      ) : (
        <>
          <section class="item-meta">
            <h3>Where it comes from</h3>
            <p>{d.context}</p>
            <SourceList sources={d.sources} grading={d.grading} />
            {d.notes ? <p class="muted small">{d.notes}</p> : null}
            <Opinions ops={d.opinions} />
          </section>
          <p>
            <ReviewBadge review={d.review} />
          </p>
        </>
      )}
    </article>
  )
}
