import { useState } from 'preact/hooks'
import { External, Plus } from './Icons'
import { content, gradeLabel, reviewerName, sourceLabel, type Evidence, type Grading, type Review, type Source } from '../lib/content'

export function ReviewBadge({ review }: { review: Review }) {
  if (review.status === 'scholar-reviewed') {
    return (
      <span class="badge badge-green" title="Checked by a qualified reviewer">
        Reviewed by {(review.by ?? []).map(reviewerName).join(', ')}
        {review.date ? `, ${review.date}` : ''}
      </span>
    )
  }
  return (
    <span class="badge badge-amber" title="The reference has been checked against the source. A qualified scholar has not yet reviewed it.">
      Source checked · awaiting scholarly review
    </span>
  )
}

export function SourceChip({ sources, grading }: { sources: Source[]; grading?: Grading }) {
  const first = sources[0]
  return (
    <span class="chip">
      {sourceLabel(first)}
      {sources.length > 1 ? ` +${sources.length - 1}` : ''}
      {grading ? ` · ${gradeLabel(grading)}` : ''}
    </span>
  )
}

export function SourceList({ sources, grading }: { sources: Source[]; grading?: Grading }) {
  return (
    <div class="sources">
      <ul>
        {sources.map((s) => (
          <li key={`${s.collection}-${s.number}`}>
            {s.url ? (
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {sourceLabel(s)} <External />
              </a>
            ) : (
              sourceLabel(s)
            )}
            {s.note ? <span class="muted"> · {s.note}</span> : null}
          </li>
        ))}
      </ul>
      {grading ? (
        <p class="muted small">
          Grading: <strong>{gradeLabel(grading)}</strong> ({grading.by})
        </p>
      ) : null}
    </div>
  )
}

/** One-line summary of a piece of evidence: its main reference and, for hadith, the grading and who graded it. */
export function EvidenceLine({ id }: { id: string }) {
  const e: Evidence | undefined = content.evidence[id]
  if (!e) return null
  return (
    <p class="evidence-line small">
      <SourceChip sources={e.sources} grading={e.grading} />{' '}
      {e.grading ? (
        <span class="muted">Graded {gradeLabel(e.grading).toLowerCase()} by {e.grading.by}</span>
      ) : (
        <span class="muted">{e.title}</span>
      )}
    </p>
  )
}

export function EvidenceCard({ id, defaultOpen = false }: { id: string; defaultOpen?: boolean }) {
  const e: Evidence | undefined = content.evidence[id]
  const [open, setOpen] = useState(defaultOpen)
  if (!e) return null
  return (
    <div class={`evidence${open ? ' is-open' : ''}`}>
      <button class="evidence-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>
          {e.title}
          <span class="evidence-ref">
            <SourceChip sources={e.sources} grading={e.grading} />
          </span>
        </span>
        <span class="evidence-toggle">
          <Plus />
        </span>
      </button>
      <div class="evidence-reveal">
        <div class="evidence-body">
          {e.arabic ? (
            <p class="arabic arabic-small" lang="ar" dir="rtl">
              {e.arabic}
            </p>
          ) : null}
          <p>{e.summary}</p>
          <SourceList sources={e.sources} grading={e.grading} />
        </div>
      </div>
    </div>
  )
}
