import { useMemo, useState } from 'preact/hooks'
import { content, getItem, itemHref, passageRef, type Collection } from '../lib/content'
import { SuggestLink } from '../components/Suggest'
import { ChevronRight } from '../components/Icons'

export const duaCollections = () => content.collections.filter((c) => c.group === 'duas')

export function countLabel(c: Collection) {
  const kinds = c.items.map((i) => getItem(i)?.kind)
  const q = kinds.filter((k) => k === 'quran').length
  const d = kinds.filter((k) => k === 'dua').length
  return [q ? `${q} Qur'an` : '', d ? `${d} supplication${d > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')
}

// Folds case and the marks used in transliteration, so "dua" finds "du'a" and "Ḥasan" finds "hasan".
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ'‘’ʿʾ`-]/g, '')
    .toLowerCase()

interface Entry { id: string; title: string; sub: string; text: string }

function useIndex(): Entry[] {
  return useMemo(() => {
    const ids = [...new Set(duaCollections().flatMap((c) => c.items))]
    const where = new Map<string, string[]>()
    for (const c of duaCollections()) for (const i of c.items) where.set(i, [...(where.get(i) ?? []), c.title])
    return ids.flatMap((id) => {
      const it = getItem(id)
      if (!it) return []
      const cols = (where.get(id) ?? []).join(' · ')
      if (it.kind === 'quran') {
        const p = it.item
        const text = [p.title, p.summary, ...p.ayahs.map((a) => a.en), cols].join(' ')
        return [{ id, title: p.title, sub: `Qur'an ${passageRef(p)} · ${cols}`, text: fold(text) }]
      }
      const d = it.item
      const parts = d.parts ?? []
      const text = [d.title, d.translation, d.transliteration ?? '', d.context, ...parts.map((x) => `${x.translation} ${x.transliteration ?? ''}`), cols].join(' ')
      return [{ id, title: d.title, sub: cols, text: fold(text) }]
    })
  }, [])
}

export function DuasPage() {
  const [q, setQ] = useState('')
  const index = useIndex()
  const words = fold(q).split(/\s+/).filter(Boolean)
  const results = words.length ? index.filter((e) => words.every((w) => e.text.includes(w))) : []
  return (
    <div class="page">
      <header class="page-head">
        <h1>Duas</h1>
        <p class="lede">
          Supplications and remembrance from the Qur'an and the Sunnah, for the day, the night, travel, illness,
          distress and more. Each one shows its source and grading. The few that are weak, or are the words of a
          Companion rather than the Prophet ﷺ, are clearly marked.
        </p>
      </header>
      <input
        class="search"
        type="search"
        placeholder="Search duas, e.g. sleep, travel, forgiveness"
        aria-label="Search duas"
        value={q}
        onInput={(e) => setQ((e.target as HTMLInputElement).value)}
      />
      {words.length ? (
        results.length ? (
          <div class="group">
            {results.slice(0, 60).map((e) => (
              <a class="group-row" href={itemHref(e.id)} key={e.id}>
                <span class="row-text">
                  <h3>{e.title}</h3>
                  <p class="row-meta">{e.sub}</p>
                </span>
                <ChevronRight />
              </a>
            ))}
          </div>
        ) : (
          <p class="muted">Nothing matches "{q}".</p>
        )
      ) : (
        <div class="group">
          {duaCollections().map((c) => (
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
      )}
      <SuggestLink page="duas" label="Suggest a supplication" />
    </div>
  )
}
