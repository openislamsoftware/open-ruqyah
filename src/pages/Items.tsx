import { content, getDua, getItem, getPassage } from '../lib/content'
import { PassageView } from '../components/Passage'
import { DuaView } from '../components/Dua'
import { SuggestLink } from '../components/Suggest'
import { NotFound } from './NotFound'
import { ChevronLeft } from '../components/Icons'

function ItemList({ items }: { items: string[] }) {
  return (
    <div class="stack">
      {items.map((itemId) => {
        const it = getItem(itemId)
        if (!it) return null
        return it.kind === 'quran' ? (
          <PassageView p={it.item} compact key={itemId} />
        ) : (
          <DuaView d={it.item} compact key={itemId} />
        )
      })}
    </div>
  )
}

export function CollectionPage({ id }: { id: string }) {
  const c = content.collections.find((x) => x.id === id)
  if (!c) return <NotFound />
  const duas = c.group === 'duas'
  const jump = (i: number) =>
    document.getElementById(`section-${i}`)?.scrollIntoView({
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  return (
    <div class="page">
      <a class="back" href={duas ? '#/duas' : '#/'}>
        <ChevronLeft /> {duas ? 'Duas' : 'Collections'}
      </a>
      <header class="page-head">
        <h1>{c.title}</h1>
        {c.description ? <p class="lede">{c.description}</p> : null}
      </header>
      {c.sections ? (
        <>
          {c.sections.length > 2 ? (
            <nav class="chips" aria-label="Sections">
              {c.sections.map((s, i) => (
                <button type="button" class="chip" onClick={() => jump(i)} key={s.title}>
                  {s.title}
                </button>
              ))}
            </nav>
          ) : null}
          {c.sections.map((s, i) => (
            <section class="collection-section" key={s.title}>
              <h2 class="section-title" id={`section-${i}`}>
                {s.title}
              </h2>
              {s.note ? <p class="muted">{s.note}</p> : null}
              <ItemList items={s.items} />
            </section>
          ))}
        </>
      ) : (
        <ItemList items={c.items} />
      )}
      <SuggestLink page={`c/${c.id}`} />
    </div>
  )
}

export function PassagePage({ id }: { id: string }) {
  const p = getPassage(id)
  if (!p) return <NotFound />
  return (
    <div class="page">
      <a class="back" href="javascript:history.back()">
        <ChevronLeft /> Back
      </a>
      <PassageView p={p} />
      <SuggestLink page={`quran/${p.id}`} />
    </div>
  )
}

export function DuaPage({ id }: { id: string }) {
  const d = getDua(id)
  if (!d) return <NotFound />
  return (
    <div class="page">
      <a class="back" href="javascript:history.back()">
        <ChevronLeft /> Back
      </a>
      <DuaView d={d} />
      <SuggestLink page={`dua/${d.id}`} />
    </div>
  )
}
