import { useEffect, useMemo, useState } from 'preact/hooks'
import { allPages } from '../lib/content'
import { load, save } from '../lib/storage'
import { APP_VERSION, CONTACT_EMAIL, REPO_URL } from '../config'
import { ChevronLeft, External } from '../components/Icons'

// Content suggestions. Everything is written and saved on the device, so this
// works offline. Sending is always the user's own action: a prefilled public
// GitHub issue, an email, or copy/share to hand it to a maintainer.

const TYPES = [
  ['correction', 'Correction to existing text, reference or translation'],
  ['new-dua', 'New supplication (dua)'],
  ['new-verse', "New Qur'an passage"],
  ['translation', 'New or better translation'],
  ['article', 'Lesson / article content'],
  ['audio', 'Recitation audio source'],
  ['other', 'Other'],
] as const

interface Draft {
  page: string
  type: string
  details: string
  arabic: string
  reference: string
  grading: string
  link: string
  name: string
  notWeak: boolean
  ownWords: boolean
}

const EMPTY: Draft = {
  page: 'new',
  type: 'correction',
  details: '',
  arabic: '',
  reference: '',
  grading: '',
  link: '',
  name: '',
  notWeak: false,
  ownWords: false,
}

const DRAFT_KEY = 'suggestion-draft'

function toText(d: Draft, pageLabel: string) {
  const type = TYPES.find(([k]) => k === d.type)?.[1] ?? d.type
  const lines = [
    `Page: ${d.page} (${pageLabel})`,
    `Type: ${type}`,
    `App version: ${APP_VERSION}`,
    '',
    'Details:',
    d.details || '-',
  ]
  if (d.arabic) lines.push('', 'Arabic text:', d.arabic)
  if (d.reference) lines.push('', `Reference: ${d.reference}`)
  if (d.grading) lines.push(`Grading and who graded it: ${d.grading}`)
  if (d.link) lines.push(`Source link: ${d.link}`)
  if (d.name) lines.push('', `Suggested by: ${d.name}`)
  lines.push(
    '',
    `[${d.notWeak ? 'x' : ' '}] To my knowledge this narration is not weak or fabricated`,
    `[${d.ownWords ? 'x' : ' '}] Any translation is my own or openly licensed, not copied from a copyrighted book or site`,
  )
  return lines.join('\n')
}

function issueUrl(d: Draft, pageLabel: string) {
  const q = new URLSearchParams({
    template: 'content-submission.yml',
    title: `[${d.page}] ${d.details.split('\n')[0].slice(0, 70) || 'Content suggestion'}`,
    page: d.page,
    type: d.type,
    details: d.details,
    arabic: d.arabic,
    reference: d.reference,
    grading: d.grading,
    link: d.link,
  })
  const url = `${REPO_URL}/issues/new?${q}`
  // Very long URLs fail; fall back to an empty form plus the clipboard.
  return url.length < 7000 ? { url, complete: true } : { url: `${REPO_URL}/issues/new?template=content-submission.yml&page=${encodeURIComponent(d.page)}`, complete: false, text: toText(d, pageLabel) }
}

export function Contribute({ page }: { page?: string | null }) {
  const pages = useMemo(allPages, [])
  const [d, setD] = useState<Draft>(() => {
    const saved = load<Draft | null>(DRAFT_KEY, null)
    const base = saved ?? EMPTY
    return page && pages.some(([id]) => id === page) ? { ...base, page } : base
  })
  const [status, setStatus] = useState<string | null>(null)

  useEffect(() => {
    if (page && pages.some(([id]) => id === page)) setD((cur) => ({ ...cur, page }))
  }, [page])

  const update = (patch: Partial<Draft>) => {
    const next = { ...d, ...patch }
    setD(next)
    save(DRAFT_KEY, next)
    setStatus('Saved on this device')
  }

  const pageLabel = pages.find(([id]) => id === d.page)?.[1] ?? d.page
  const text = toText(d, pageLabel)
  const ready = d.details.trim().length > 0

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied. Paste it into a message to the project.')
    } catch {
      setStatus('Could not copy automatically. Select the preview below and copy it.')
    }
  }

  const share = async () => {
    try {
      await navigator.share({ title: 'Ruqyah app content suggestion', text })
    } catch {
      /* cancelled */
    }
  }

  const openIssue = async () => {
    const res = issueUrl(d, pageLabel)
    if (!res.complete && res.text) {
      try {
        await navigator.clipboard.writeText(res.text)
      } catch {
        /* ignore */
      }
      setStatus('Your suggestion is long, so it was copied. Paste it into the form that opens.')
    }
    window.open(res.url, '_blank', 'noopener')
  }

  const clear = () => {
    setD({ ...EMPTY, page: d.page })
    save(DRAFT_KEY, null)
    setStatus('Draft cleared')
  }

  const field = (key: keyof Draft) => ({
    value: d[key] as string,
    onInput: (e: Event) => update({ [key]: (e.target as HTMLInputElement).value } as Partial<Draft>),
  })

  return (
    <div class="page">
      <a class="back" href="javascript:history.back()">
        <ChevronLeft /> Back
      </a>
      <header class="page-head">
        <h1>Suggest content</h1>
        <p class="lede">
          Suggest a correction, a new supplication, a better translation or lesson content for any page. Every
          suggestion is checked against its source and reviewed before it goes into the app.
        </p>
      </header>
      <p class="notice small">
        Please do not include personal or medical details. GitHub issues are public. Your draft is saved only on this
        device until you send it.
      </p>

      <form class="sheet-card form" onSubmit={(e) => e.preventDefault()}>
        <label class="field">
          <span>Which page is this for?</span>
          <select value={d.page} onChange={(e) => update({ page: (e.target as HTMLSelectElement).value })}>
            {pages.map(([id, label]) => (
              <option value={id} key={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label class="field">
          <span>What kind of suggestion?</span>
          <select value={d.type} onChange={(e) => update({ type: (e.target as HTMLSelectElement).value })}>
            {TYPES.map(([k, label]) => (
              <option value={k} key={k}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label class="field">
          <span>Details *</span>
          <textarea rows={5} placeholder="What should change, or what should be added, and why?" {...field('details')} />
        </label>
        <label class="field">
          <span>Arabic text (if any)</span>
          <textarea rows={3} lang="ar" dir="rtl" class="arabic-input" {...field('arabic')} />
        </label>
        <label class="field">
          <span>Reference</span>
          <input type="text" placeholder="e.g. Sahih Muslim 2202, or Qur'an 2:255" {...field('reference')} />
        </label>
        <label class="field">
          <span>Grading and who graded it (for hadith)</span>
          <input type="text" placeholder="e.g. Sahih, al-Albani in Sahih al-Jami' 1303" {...field('grading')} />
        </label>
        <label class="field">
          <span>Source link</span>
          <input type="url" placeholder="https://" {...field('link')} />
        </label>
        <label class="field">
          <span>Your name (optional, for credit)</span>
          <input type="text" {...field('name')} />
        </label>
        <label class="check">
          <input type="checkbox" checked={d.notWeak} onChange={() => update({ notWeak: !d.notWeak })} />
          To my knowledge this narration is not weak or fabricated
        </label>
        <label class="check">
          <input type="checkbox" checked={d.ownWords} onChange={() => update({ ownWords: !d.ownWords })} />
          Any translation is my own or openly licensed, not copied from a copyrighted book or site
        </label>
        {status ? (
          <p class="form-status" role="status">
            {status}
          </p>
        ) : null}
      </form>

      <h2 class="section-title">Send it</h2>
      <div class="send-actions">
        <button class="btn btn-primary btn-lg wide" disabled={!ready} onClick={openIssue}>
          Open as a GitHub issue <External />
        </button>
        {CONTACT_EMAIL ? (
          <a
            class={`btn btn-tint${ready ? '' : ' disabled'}`}
            href={ready ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Ruqyah app suggestion: ${d.page}`)}&body=${encodeURIComponent(text)}` : undefined}
          >
            Email it
          </a>
        ) : null}
        {'share' in navigator ? (
          <button class="btn btn-tint" disabled={!ready} onClick={share}>
            Share…
          </button>
        ) : null}
        <button class="btn btn-tint" disabled={!ready} onClick={copy}>
          Copy as text
        </button>
        <button class="btn btn-quiet" onClick={clear}>
          Clear draft
        </button>
      </div>
      <p class="small muted">
        GitHub needs a free account and an internet connection. Without one, copy or share the text and send it to a
        maintainer listed in the project README.
      </p>

      <details class="sheet-card disclosure">
        <summary>Preview</summary>
        <pre class="preview">{text}</pre>
      </details>
    </div>
  )
}
