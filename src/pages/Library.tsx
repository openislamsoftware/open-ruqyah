import { content } from '../lib/content'
import { EvidenceCard, ReviewBadge } from '../components/Badges'
import { SuggestLink } from '../components/Suggest'
import { NotFound } from './NotFound'
import { ChevronLeft, ChevronRight } from '../components/Icons'

export function Library() {
  return (
    <div class="page">
      <header class="page-head">
        <h1>Learn</h1>
        <p class="lede">Short lessons on ruqyah from the Qur'an, the Sunnah and the scholars.</p>
      </header>
      <nav class="group" aria-label="Questions">
        <a class="group-row" href="#/faq">
          <span class="row-text">
            <h3>Common questions</h3>
            <p class="muted">Short answers, with sources, to what people ask most.</p>
          </span>
          <ChevronRight />
        </a>
        <a class="group-row" href="#/books">
          <span class="row-text">
            <h3>Books to learn from</h3>
            <p class="muted">How to pray in each school, and books on belief.</p>
          </span>
          <ChevronRight />
        </a>
      </nav>
      <h2 class="section-title">Lessons</h2>
      <div class="group">
        {content.articles.map((a) => (
          <a class="group-row" href={`#/learn/${a.slug}`} key={a.slug}>
            <span class="row-text">
              <h3>{a.title}</h3>
              <p class="muted">{a.summary}</p>
            </span>
            <ChevronRight />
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
      <a class="back" href="#/learn">
        <ChevronLeft /> Learn
      </a>
      <header class="page-head">
        <h1>{a.title}</h1>
        <p>
          <ReviewBadge review={a.review} />
        </p>
      </header>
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
