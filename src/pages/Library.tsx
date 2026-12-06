import { content } from '../lib/content'
import { EvidenceCard, ReviewBadge } from '../components/Badges'
import { SuggestLink } from '../components/Suggest'
import { NotFound } from './NotFound'

export function Library() {
  return (
    <div class="page">
      <h1>Learn</h1>
      <p class="muted">Short lessons on ruqyah from the Qur'an, the Sunnah and the scholars.</p>
      <div class="list">
        {content.articles.map((a) => (
          <a class="card list-item" href={`#/learn/${a.slug}`} key={a.slug}>
            <h3>{a.title}</h3>
            <p class="muted">{a.summary}</p>
          </a>
        ))}
      </div>
      <SuggestLink page="learn" label="Suggest a new lesson" />
    </div>
  )
}

export function ArticlePage({ slug }: { slug: string }) {
  const a = content.articles.find((x) => x.slug === slug)
  if (!a) return <NotFound />
  return (
    <div class="page">
      <a class="back" href="#/learn">← Learn</a>
      <h1>{a.title}</h1>
      <p>
        <ReviewBadge review={a.review} />
      </p>
      <div class="prose" dangerouslySetInnerHTML={{ __html: a.html }} />
      {a.evidence.length ? (
        <section class="item-meta">
          <h3>Evidence cited</h3>
          {a.evidence.map((e) => (
            <EvidenceCard id={e} key={e} />
          ))}
        </section>
      ) : null}
      <SuggestLink page={`learn/${a.slug}`} />
    </div>
  )
}
