import { useEffect } from 'preact/hooks'
import { content } from '../lib/content'
import { EvidenceLine, ReviewBadge } from '../components/Badges'
import { SuggestLink } from '../components/Suggest'
import { API_URL, CONTACT_EMAIL } from '../config'
import { ChevronLeft, ChevronRight } from '../components/Icons'

// Common questions, bundled with the app so they work offline. Each answer
// only repeats what the rest of the app says, with the same sources.

export function ContactCard() {
  if (!CONTACT_EMAIL && !API_URL) return null
  return (
    <section class="sheet-card contact-card">
      <h2>Still unsure? Talk to us</h2>
      <p class="muted">
        Volunteers answer from the Qur'an and Sunnah. This is not an emergency service: if anyone is in danger, call
        your local emergency number.
      </p>
      <div class="contact-actions">
        {API_URL ? (
          <a class="btn btn-tint" href="#/ask">
            Ask in the app
          </a>
        ) : null}
        {CONTACT_EMAIL ? (
          <a class="btn btn-tint" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Ruqyah question')}`}>
            Email {CONTACT_EMAIL}
          </a>
        ) : null}
      </div>
      {CONTACT_EMAIL ? <p class="small muted">By email, we reply to you by email. No account needed.</p> : null}
    </section>
  )
}

export function FaqPage({ open }: { open?: string }) {
  const { title, intro, review, questions } = content.faq

  // A shared link to one question opens it and scrolls to it.
  useEffect(() => {
    if (open) document.getElementById(`q-${open}`)?.scrollIntoView({ block: 'start' })
  }, [open])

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

      <div class="faq">
        {questions.map((q) => (
          <details class="faq-item" id={`q-${q.id}`} key={q.id} open={q.id === open}>
            <summary>{q.question}</summary>
            <div class="prose" dangerouslySetInnerHTML={{ __html: q.html }} />
            <div class="faq-sources">
              {q.evidence.map((e) => (
                <EvidenceLine id={e} key={e} />
              ))}
              <a class="link-btn small" href={`#/contribute?page=${encodeURIComponent(`faq/${q.id}`)}`}>
                Suggest a correction
              </a>
            </div>
          </details>
        ))}
      </div>

      {API_URL ? (
        <nav class="group" aria-label="More answers">
          <a class="group-row" href="#/ask/faq">
            <span class="row-text">
              <h3>Questions others have asked</h3>
              <p class="muted">Answers from responders in the Ask tab, shared without names.</p>
            </span>
            <ChevronRight />
          </a>
        </nav>
      ) : null}

      <ContactCard />
      <SuggestLink page="faq" label="Suggest a question or a correction" />
    </div>
  )
}
