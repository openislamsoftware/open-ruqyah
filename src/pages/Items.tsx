import { content, getDua, getItem, getPassage } from '../lib/content'
import { PassageView } from '../components/Passage'
import { DuaView } from '../components/Dua'
import { SuggestLink } from '../components/Suggest'
import { NotFound } from './NotFound'

export function CollectionPage({ id }: { id: string }) {
  const c = content.collections.find((x) => x.id === id)
  if (!c) return <NotFound />
  return (
    <div class="page">
      <a class="back" href="#/">← Collections</a>
      <h1>{c.title}</h1>
      {c.description ? <p class="muted">{c.description}</p> : null}
      <div class="stack">
        {c.items.map((itemId) => {
          const it = getItem(itemId)
          if (!it) return null
          return it.kind === 'quran' ? (
            <PassageView p={it.item} compact key={itemId} />
          ) : (
            <DuaView d={it.item} compact key={itemId} />
          )
        })}
      </div>
      <SuggestLink page={`c/${c.id}`} />
    </div>
  )
}

export function PassagePage({ id }: { id: string }) {
  const p = getPassage(id)
  if (!p) return <NotFound />
  return (
    <div class="page">
      <a class="back" href="javascript:history.back()">← Back</a>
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
      <a class="back" href="javascript:history.back()">← Back</a>
      <DuaView d={d} />
      <SuggestLink page={`dua/${d.id}`} />
    </div>
  )
}
