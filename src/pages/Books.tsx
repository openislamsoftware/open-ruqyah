import { content, type Book } from '../lib/content'
import { ReviewBadge } from '../components/Badges'
import { SuggestLink } from '../components/Suggest'
import { ChevronLeft, External } from '../components/Icons'

// Books to learn from: how to pray in each school, and creed. We only link to
// copies that are free from the author, translator or publisher; nothing is
// rehosted here.

function BookRow({ b }: { b: Book }) {
  return (
    <a class="group-row book-row" href={b.url} target="_blank" rel="noopener noreferrer">
      <span class="row-text">
        <h3>{b.title}</h3>
        {b.title_ar ? (
          <p class="book-ar" lang="ar" dir="rtl">
            {b.title_ar}
          </p>
        ) : null}
        <p class="muted">
          {b.author}
          {b.died ? ` (${b.died})` : ''}
          {b.translator ? `, translated by ${b.translator}` : ''}
        </p>
        <p class="small">{b.covers}</p>
        <p class="row-meta">
          {b.language}
          {b.format ? ` · ${b.format}` : ''}
          {b.note ? ` · ${b.note}` : ''}
        </p>
      </span>
      <External size={16} />
    </a>
  )
}

export function BooksPage() {
  const { title, intro, review, sections } = content.books
  return (
    <div class="page">
      <a class="back" href="#/learn">
        <ChevronLeft /> Learn
      </a>
      <header class="page-head">
        <h1>{title}</h1>
        <p class="lede">{intro}</p>
        <p>
          <ReviewBadge review={review} />
        </p>
      </header>
      {sections.map((s) => (
        <section key={s.id} id={`books-${s.id}`}>
          <h2 class="section-title">{s.title}</h2>
          {s.note ? <p class="group-note">{s.note}</p> : null}
          <nav class="group" aria-label={s.title}>
            {s.books.map((b) => (
              <BookRow b={b} key={b.url} />
            ))}
          </nav>
        </section>
      ))}
      <SuggestLink page="books" label="Suggest a book" />
    </div>
  )
}
