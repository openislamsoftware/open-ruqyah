import { useEffect, useRef, useState } from 'preact/hooks'
import { errorText, isStaff, pb, roleOf, useUser, when, type Faq, type Message, type Role, type Thread, type User } from '../lib/api'
import { load, save } from '../lib/storage'
import { CONTACT_EMAIL, EMAIL_ENABLED, REPLY_TIME } from '../config'
import { ChevronLeft, ChevronRight } from '../components/Icons'

// "Ask a question": private threads between an asker and the responders.
// Reading the rest of the app never needs an account; this section does,
// so that a reply has somewhere to go.

const CRISIS =
  /(suicid|kill (my|him|her|them)sel|end (my life|it all)|want to die|self[- ]?harm|hurt(ing)? (my|him|her)sel|cut(ting)? myself|overdos|not breathing|can'?t breathe|stopped breathing|unconscious|won'?t wake|seizure|bleeding|attack(ing|ed) (me|us|my|someone)|abus(e|ing|ed))/i

function CrisisBox() {
  return (
    <div class="crisis" role="alert">
      <strong>If anyone is in danger right now, call your local emergency number</strong> (999 in the UK, 112 in
      Europe, 911 in North America, 000 in Australia). If you are thinking about harming yourself, please also contact a
      local crisis line or someone you trust. You can still send your question, but a reply may take time.
    </div>
  )
}

function Back({ href, label }: { href: string; label: string }) {
  return (
    <a class="back" href={href}>
      <ChevronLeft /> {label}
    </a>
  )
}

const STATUS: Record<Thread['status'], string> = { open: 'Waiting for a reply', answered: 'Answered', closed: 'Closed' }

function StatusChip({ t }: { t: Thread }) {
  return (
    <span class={`status status-${t.status}`}>
      {STATUS[t.status] ?? t.status}
      {t.crisis ? ' · urgent' : ''}
    </span>
  )
}

function ContactRow() {
  if (!CONTACT_EMAIL) return null
  return (
    <a class="group-row" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Ruqyah question')}`}>
      <span class="row-text">
        <h3>Prefer email?</h3>
        <p class="muted">
          Write to {CONTACT_EMAIL} and we will reply by email. No account needed.
        </p>
      </span>
      <ChevronRight />
    </a>
  )
}

function BeforeYouAsk() {
  return (
    <ul class="ask-points">
      <li>
        <strong>This is not an emergency service.</strong> Replies come from volunteers, {REPLY_TIME}.
      </li>
      <li>
        Responders answer from the Qur'an and Sunnah. They will not diagnose possession, sihr or the evil eye, and they
        will never tell you to stop medical treatment.
      </li>
      <li>
        Never pay anyone or move to private contact because of a reply here. Real responders will not ask you to.
      </li>
      <li>Keep personal details to what is needed. Only you and the responders can read your question.</li>
    </ul>
  )
}

/* ---------- sign in / sign up ---------- */

function AuthForm() {
  const [mode, setMode] = useState<'in' | 'up'>('up')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  const submit = async (e: Event) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      if (mode === 'up') {
        await pb.collection('users').create({ name: name.trim(), email: email.trim(), password, passwordConfirm: password })
      }
      await pb.collection('users').authWithPassword(email.trim(), password)
    } catch (err) {
      setMsg(mode === 'in' && (err as { status?: number }).status === 400 ? 'Email or password is not right.' : errorText(err))
    }
    setBusy(false)
  }

  const reset = async () => {
    if (!email.trim()) return setMsg('Enter your email first.')
    try {
      await pb.collection('users').requestPasswordReset(email.trim())
      setMsg('If that email has an account, a reset link is on its way.')
    } catch (err) {
      setMsg(errorText(err))
    }
  }

  return (
    <form class="sheet-card form" onSubmit={submit}>
      <div class="segmented" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'up'} class={mode === 'up' ? 'on' : ''} onClick={() => setMode('up')}>
          Create account
        </button>
        <button type="button" role="tab" aria-selected={mode === 'in'} class={mode === 'in' ? 'on' : ''} onClick={() => setMode('in')}>
          Sign in
        </button>
      </div>
      {mode === 'up' ? (
        <label class="field">
          <span>Name shown to responders</span>
          <input type="text" required maxLength={60} autoComplete="nickname" placeholder="A first name or nickname is fine" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} />
        </label>
      ) : null}
      <label class="field">
        <span>Email</span>
        <input type="email" required autoComplete="email" value={email} onInput={(e) => setEmail((e.target as HTMLInputElement).value)} />
      </label>
      <label class="field">
        <span>Password{mode === 'up' ? ' (at least 8 characters)' : ''}</span>
        <input
          type="password"
          required
          minLength={8}
          autoComplete={mode === 'up' ? 'new-password' : 'current-password'}
          value={password}
          onInput={(e) => setPassword((e.target as HTMLInputElement).value)}
        />
      </label>
      {mode === 'up' ? (
        <label class="check">
          <input type="checkbox" checked={agree} onChange={() => setAgree(!agree)} />
          I understand this is not an emergency service, and responders cannot diagnose me.
        </label>
      ) : null}
      {msg ? (
        <p class="form-status" role="status">
          {msg}
        </p>
      ) : null}
      <button class="btn btn-primary btn-lg wide" disabled={busy || (mode === 'up' && !agree)}>
        {busy ? 'Please wait…' : mode === 'up' ? 'Create account' : 'Sign in'}
      </button>
      {mode === 'in' && EMAIL_ENABLED ? (
        <button type="button" class="btn btn-quiet btn-sm" onClick={reset}>
          Forgot your password?
        </button>
      ) : null}
      {mode === 'in' && !EMAIL_ENABLED && CONTACT_EMAIL ? (
        <p class="group-note">Forgot your password? Email {CONTACT_EMAIL} from the address you signed up with.</p>
      ) : null}
    </form>
  )
}

/* ---------- home ---------- */

function MyThreads({ user }: { user: User }) {
  const [threads, setThreads] = useState<Thread[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    pb.collection('threads')
      .getList<Thread>(1, 50, { filter: pb.filter('owner = {:id}', { id: user.id }), sort: '-last_message_at' })
      .then((r) => setThreads(r.items))
      .catch((e) => setError(errorText(e)))
  }, [user.id])
  if (error) return <p class="error small">{error}</p>
  if (!threads) return <p class="muted small">Loading your questions…</p>
  if (!threads.length) return <p class="group-note">You have not asked anything yet.</p>
  return <ThreadList threads={threads} />
}

function ThreadList({ threads, showOwner = false }: { threads: Thread[]; showOwner?: boolean }) {
  return (
    <div class="group">
      {threads.map((t) => (
        <a class="group-row" href={`#/ask/t/${t.id}`} key={t.id}>
          <span class="row-text">
            <h3>{t.subject}</h3>
            <p class="row-meta">
              <StatusChip t={t} /> {showOwner && t.expand?.owner ? `· ${t.expand.owner.name || 'Member'} ` : ''}· {when(t.last_message_at || t.created)}
            </p>
          </span>
          <ChevronRight />
        </a>
      ))}
    </div>
  )
}

function AccountRow({ user }: { user: User }) {
  const [confirm, setConfirm] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const del = async () => {
    try {
      await pb.collection('users').delete(user.id)
      pb.authStore.clear()
    } catch (e) {
      setMsg(errorText(e))
    }
  }
  return (
    <section class="settings">
      <h2 class="group-title">Account</h2>
      <div class="group">
        <div class="setting">
          <span class="setting-label">
            Signed in as <strong>{user.name || 'you'}</strong>
            {roleOf(user) !== 'member' ? <span class="muted"> · {roleOf(user)}</span> : null}
          </span>
          <button class="btn btn-quiet btn-sm" onClick={() => pb.authStore.clear()}>
            Sign out
          </button>
        </div>
        <div class="setting">
          <span class="setting-label">{confirm ? 'Delete your account and all your questions?' : 'Delete account'}</span>
          {confirm ? (
            <span class="row">
              <button class="btn btn-quiet btn-sm" onClick={() => setConfirm(false)}>
                Cancel
              </button>
              <button class="btn btn-danger btn-sm" onClick={del}>
                Delete
              </button>
            </span>
          ) : (
            <button class="btn btn-quiet btn-sm" onClick={() => setConfirm(true)}>
              Delete…
            </button>
          )}
        </div>
      </div>
      {msg ? <p class="error small">{msg}</p> : null}
    </section>
  )
}

function AskHome() {
  const user = useUser()
  return (
    <div class="page">
      <header class="page-head">
        <h1>Ask a question</h1>
        <p class="lede">
          Stuck, unsure, or shaken by something that happened during ruqyah? You are not alone. Ask privately and a
          responder will reply.
        </p>
      </header>

      <BeforeYouAsk />

      <nav class="group" aria-label="Help now">
        <a class="group-row" href="#/guide/if-something-happens">
          <span class="row-text">
            <h3>If something happens during ruqyah</h3>
            <p class="muted">What to do right now, while you wait for a reply.</p>
          </span>
          <ChevronRight />
        </a>
        <a class="group-row" href="#/faq">
          <span class="row-text">
            <h3>Common questions</h3>
            <p class="muted">Short answers, with sources, to what people ask most.</p>
          </span>
          <ChevronRight />
        </a>
        <a class="group-row" href="#/ask/faq">
          <span class="row-text">
            <h3>Questions others have asked</h3>
            <p class="muted">Answered questions, shared without names.</p>
          </span>
          <ChevronRight />
        </a>
        <ContactRow />
      </nav>

      {user ? (
        <>
          <a class="btn btn-primary btn-lg wide" href="#/ask/new">
            Ask a new question
          </a>
          {isStaff(user) ? (
            <nav class="group" aria-label="Responders">
              <a class="group-row" href="#/ask/inbox">
                <span class="row-text">
                  <h3>Responder inbox</h3>
                  <p class="muted">Questions waiting for a reply.</p>
                </span>
                <ChevronRight />
              </a>
              {roleOf(user) === 'admin' ? (
                <a class="group-row" href="#/ask/roles">
                  <span class="row-text">
                    <h3>Manage responders</h3>
                    <p class="muted">Give or remove the responder and admin roles.</p>
                  </span>
                  <ChevronRight />
                </a>
              ) : null}
            </nav>
          ) : null}
          <h2 class="section-title">Your questions</h2>
          <MyThreads user={user} />
          <AccountRow user={user} />
        </>
      ) : (
        <>
          <h2 class="section-title">Sign in to ask</h2>
          <p class="group-note">
            An account lets responders reply to you privately. Everything else in the app works without one.
          </p>
          <AuthForm />
        </>
      )}

      <p class="group-note">
        <strong>Privacy.</strong> We store your name, email and messages on the project's own server. Only you,
        responders and admins can read your questions, and responders cannot see your email address. An admin may share
        a question and its answer in the public list with names and personal details removed. Delete your account at any
        time and your questions are deleted with it.
      </p>
    </div>
  )
}

/* ---------- new question ---------- */

function NewQuestion() {
  const user = useUser()
  const [d, setD] = useState(() => load<{ subject: string; body: string } | null>('ask-draft', null) ?? { subject: '', body: '' })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(navigator.onLine)
    addEventListener('online', on)
    addEventListener('offline', on)
    return () => {
      removeEventListener('online', on)
      removeEventListener('offline', on)
    }
  }, [])
  if (!user) {
    location.hash = '#/ask'
    return null
  }
  const update = (patch: Partial<typeof d>) => {
    const next = { ...d, ...patch }
    setD(next)
    save('ask-draft', next)
  }
  const crisis = CRISIS.test(`${d.subject} ${d.body}`)
  const ready = d.subject.trim().length >= 3 && d.body.trim().length > 0

  const send = async (e: Event) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      const t = await pb.collection('threads').create<Thread>({ owner: user.id, subject: d.subject.trim(), crisis })
      await pb.collection('messages').create({ thread: t.id, body: d.body.trim() })
      save('ask-draft', null)
      location.hash = `#/ask/t/${t.id}`
    } catch (err) {
      setMsg(errorText(err))
    }
    setBusy(false)
  }

  return (
    <div class="page">
      <Back href="#/ask" label="Ask" />
      <header class="page-head">
        <h1>New question</h1>
        <p class="lede">Say what happened and what you would like help with. A responder will reply {REPLY_TIME}.</p>
      </header>
      {crisis ? <CrisisBox /> : null}
      <form class="sheet-card form" onSubmit={send}>
        <label class="field">
          <span>Subject</span>
          <input
            type="text"
            maxLength={140}
            placeholder="e.g. Shaking when I recite al-Baqarah"
            value={d.subject}
            onInput={(e) => update({ subject: (e.target as HTMLInputElement).value })}
          />
        </label>
        <label class="field">
          <span>Your question</span>
          <textarea
            rows={8}
            maxLength={5000}
            placeholder="What did you recite, what happened, and what are you unsure about?"
            value={d.body}
            onInput={(e) => update({ body: (e.target as HTMLTextAreaElement).value })}
          />
        </label>
        <p class="group-note">Your draft is saved on this device until you send it.</p>
        {msg ? (
          <p class="form-status" role="status">
            {msg}
          </p>
        ) : null}
        {!online ? <p class="form-status">You are offline. Your draft is saved; send it when you are back online.</p> : null}
        <button class="btn btn-primary btn-lg wide" disabled={!ready || busy || !online}>
          {busy ? 'Sending…' : 'Send question'}
        </button>
      </form>
    </div>
  )
}

/* ---------- a thread ---------- */

function ThreadPage({ id }: { id: string }) {
  const user = useUser()
  const [thread, setThread] = useState<Thread | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [error, setError] = useState<string | null>(null)
  const [reply, setReply] = useState(() => load<string | null>(`ask-reply-${id}`, null) ?? '')
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const staff = isStaff(user)

  const refresh = async () => {
    try {
      const [t, m] = await Promise.all([
        pb.collection('threads').getOne<Thread>(id, { expand: staff ? 'owner,assignee' : '' }),
        pb.collection('messages').getFullList<Message>({ filter: pb.filter('thread = {:id}', { id }), sort: 'created' }),
      ])
      setThread(t)
      setMessages(m)
      setError(null)
    } catch (e) {
      setError(errorText(e))
    }
  }

  useEffect(() => {
    if (!user) return
    refresh()
    // New replies appear without reloading.
    let unsub: (() => void) | undefined
    pb.collection('messages')
      .subscribe('*', (ev) => ev.record.thread === id && refresh())
      .then((u) => (unsub = u))
      .catch(() => {})
    return () => unsub?.()
  }, [id, user?.id])

  useEffect(() => end.current?.scrollIntoView({ block: 'end' }), [messages.length])

  if (!user) {
    return (
      <div class="page">
        <Back href="#/ask" label="Ask" />
        <p>Please sign in to see this question.</p>
      </div>
    )
  }

  const send = async (e: Event) => {
    e.preventDefault()
    if (!reply.trim()) return
    setBusy(true)
    try {
      await pb.collection('messages').create({ thread: id, body: reply.trim() })
      setReply('')
      save(`ask-reply-${id}`, null)
      await refresh()
    } catch (err) {
      setError(errorText(err))
    }
    setBusy(false)
  }

  const setStatus = async (patch: Partial<Thread>) => {
    try {
      await pb.collection('threads').update(id, patch)
      await refresh()
    } catch (e) {
      setError(errorText(e))
    }
  }

  const remove = async () => {
    try {
      await pb.collection('threads').delete(id)
      location.hash = '#/ask'
    } catch (e) {
      setError(errorText(e))
    }
  }

  const closed = thread?.status === 'closed'
  const crisis = CRISIS.test(reply)

  return (
    <div class="page">
      <Back href={staff && thread?.owner !== user.id ? '#/ask/inbox' : '#/ask'} label={staff && thread?.owner !== user.id ? 'Inbox' : 'Ask'} />
      {error ? <p class="error small">{error}</p> : null}
      {thread ? (
        <>
          <header class="page-head">
            <h1 class="thread-title">{thread.subject}</h1>
            <p class="row-meta">
              <StatusChip t={thread} />
              {staff && thread.expand?.owner ? ` · asked by ${thread.expand.owner.name || 'a member'}` : ''}
              {staff ? ` · ${thread.expand?.assignee ? `with ${thread.expand.assignee.name}` : 'unassigned'}` : ''}
            </p>
          </header>
          {thread.crisis && staff ? <CrisisBox /> : null}
          {staff ? (
            <div class="staff-actions">
              {thread.assignee === user.id ? (
                <button class="btn btn-quiet btn-sm" onClick={() => setStatus({ assignee: '' })}>
                  Unassign me
                </button>
              ) : (
                <button class="btn btn-tint btn-sm" onClick={() => setStatus({ assignee: user.id })}>
                  Take this question
                </button>
              )}
              {closed ? (
                <button class="btn btn-quiet btn-sm" onClick={() => setStatus({ status: 'open' })}>
                  Reopen
                </button>
              ) : (
                <button class="btn btn-quiet btn-sm" onClick={() => setStatus({ status: 'closed' })}>
                  Close
                </button>
              )}
              {roleOf(user) === 'admin' ? (
                <a class="btn btn-quiet btn-sm" href={`#/ask/faq?from=${thread.id}`}>
                  Share as FAQ
                </a>
              ) : null}
            </div>
          ) : null}
          <div class="messages">
            {messages.map((m) => (
              <div class={`msg${m.staff ? ' msg-staff' : ''}${m.author === user.id ? ' msg-mine' : ''}`} key={m.id}>
                <p class="msg-who">
                  {m.author === user.id ? 'You' : m.author_name || (m.staff ? 'Responder' : 'Member')}
                  {m.staff && m.author !== user.id ? <span class="msg-role"> · responder</span> : null}
                  <span class="muted"> · {when(m.created)}</span>
                </p>
                <p class="msg-body">{m.body}</p>
              </div>
            ))}
            <div ref={end} />
          </div>
          {!staff && thread.status === 'open' ? (
            <p class="group-note">A responder will reply {REPLY_TIME}. You can add more details below at any time.</p>
          ) : null}
          {closed && !staff ? (
            <p class="group-note">This question is closed. If you need more help, please ask a new question.</p>
          ) : (
            <form class="reply-box" onSubmit={send}>
              {crisis ? <CrisisBox /> : null}
              <label class="field">
                <span class="visually-hidden">Your reply</span>
                <textarea
                  rows={4}
                  maxLength={5000}
                  placeholder={staff ? 'Write your reply…' : 'Add more details or reply…'}
                  value={reply}
                  onInput={(e) => {
                    const v = (e.target as HTMLTextAreaElement).value
                    setReply(v)
                    save(`ask-reply-${id}`, v)
                  }}
                />
              </label>
              <button class="btn btn-primary wide" disabled={busy || !reply.trim()}>
                {busy ? 'Sending…' : 'Send'}
              </button>
            </form>
          )}
          {thread.owner === user.id ? (
            <p class="group-note">
              {confirmDelete ? (
                <>
                  Delete this question and all replies?{' '}
                  <button class="link-btn" onClick={remove}>
                    Yes, delete
                  </button>{' '}
                  <button class="link-btn" onClick={() => setConfirmDelete(false)}>
                    Cancel
                  </button>
                </>
              ) : (
                <button class="link-btn" onClick={() => setConfirmDelete(true)}>
                  Delete this question
                </button>
              )}
            </p>
          ) : null}
        </>
      ) : !error ? (
        <p class="muted">Loading…</p>
      ) : null}
    </div>
  )
}

/* ---------- responder inbox ---------- */

const TABS: [string, string, (me: string) => string][] = [
  ['open', 'Needs reply', () => 'status = "open"'],
  ['mine', 'Mine', (me) => pb.filter('assignee = {:me} && status != "closed"', { me })],
  ['answered', 'Answered', () => 'status = "answered"'],
  ['closed', 'Closed', () => 'status = "closed"'],
]

function Inbox({ tab }: { tab: string }) {
  const user = useUser()
  const [threads, setThreads] = useState<Thread[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const current = TABS.find(([k]) => k === tab) ?? TABS[0]
  useEffect(() => {
    if (!isStaff(user)) return
    setThreads(null)
    pb.collection('threads')
      .getList<Thread>(1, 100, { filter: current[2](user!.id), sort: '-crisis,-last_message_at', expand: 'owner' })
      .then((r) => setThreads(r.items))
      .catch((e) => setError(errorText(e)))
  }, [current[0], user?.id])
  if (!isStaff(user)) {
    return (
      <div class="page">
        <Back href="#/ask" label="Ask" />
        <p>This page is for responders.</p>
      </div>
    )
  }
  return (
    <div class="page">
      <Back href="#/ask" label="Ask" />
      <header class="page-head">
        <h1>Responder inbox</h1>
        <p class="lede">
          Answer from the Qur'an and Sunnah. Do not diagnose, never discourage medical care, never ask for money or move
          to private contact. Urgent questions are listed first.
        </p>
      </header>
      <div class="segmented" role="tablist">
        {TABS.map(([k, label]) => (
          <a role="tab" aria-selected={k === current[0]} class={k === current[0] ? 'on' : ''} href={`#/ask/inbox?tab=${k}`} key={k}>
            {label}
          </a>
        ))}
      </div>
      {error ? <p class="error small">{error}</p> : null}
      {!threads ? <p class="muted small">Loading…</p> : threads.length ? <ThreadList threads={threads} showOwner /> : <p class="group-note">Nothing here.</p>}
    </div>
  )
}

/* ---------- public FAQ ---------- */

function FaqEditor({ item, onDone }: { item: Partial<Faq>; onDone: () => void }) {
  const [q, setQ] = useState(item.question ?? '')
  const [a, setA] = useState(item.answer ?? '')
  const [published, setPublished] = useState(item.published ?? false)
  const [msg, setMsg] = useState<string | null>(null)
  const saveIt = async (e: Event) => {
    e.preventDefault()
    try {
      const data = { question: q.trim(), answer: a.trim(), published, sort: item.sort ?? 0 }
      if (item.id) await pb.collection('faq').update(item.id, data)
      else await pb.collection('faq').create(data)
      onDone()
    } catch (err) {
      setMsg(errorText(err))
    }
  }
  const remove = async () => {
    if (!item.id) return onDone()
    try {
      await pb.collection('faq').delete(item.id)
      onDone()
    } catch (err) {
      setMsg(errorText(err))
    }
  }
  return (
    <form class="sheet-card form" onSubmit={saveIt}>
      <p class="notice small">Remove names, places and anything that could identify the asker before publishing.</p>
      <label class="field">
        <span>Question</span>
        <textarea rows={4} maxLength={1000} value={q} onInput={(e) => setQ((e.target as HTMLTextAreaElement).value)} />
      </label>
      <label class="field">
        <span>Answer</span>
        <textarea rows={8} maxLength={8000} value={a} onInput={(e) => setA((e.target as HTMLTextAreaElement).value)} />
      </label>
      <label class="check">
        <input type="checkbox" checked={published} onChange={() => setPublished(!published)} />
        Published (visible to everyone)
      </label>
      {msg ? <p class="form-status">{msg}</p> : null}
      <div class="row">
        <button class="btn btn-primary">Save</button>
        <button type="button" class="btn btn-quiet" onClick={onDone}>
          Cancel
        </button>
        {item.id ? (
          <button type="button" class="btn btn-danger" onClick={remove}>
            Delete
          </button>
        ) : null}
      </div>
    </form>
  )
}

function FaqPage({ from }: { from: string | null }) {
  const user = useUser()
  const admin = roleOf(user) === 'admin'
  const [items, setItems] = useState<Faq[] | null>(() => load<Faq[] | null>('faq-cache', null))
  const [offline, setOffline] = useState(false)
  const [editing, setEditing] = useState<Partial<Faq> | null>(null)

  const refresh = () =>
    pb.collection('faq')
      .getFullList<Faq>({ sort: 'sort,-created' })
      .then((r) => {
        setItems(r)
        setOffline(false)
        // Keep the published answers for reading offline.
        save('faq-cache', r.filter((x) => x.published))
      })
      .catch(() => setOffline(true))

  useEffect(() => {
    refresh()
  }, [user?.id])

  // "Share as FAQ" from a thread: start from the question and the replies.
  useEffect(() => {
    if (!admin || !from) return
    pb.collection('messages')
      .getFullList<Message>({ filter: pb.filter('thread = {:id}', { id: from }), sort: 'created' })
      .then((m) =>
        setEditing({
          question: m.find((x) => !x.staff)?.body ?? '',
          answer: m.filter((x) => x.staff).map((x) => x.body).join('\n\n'),
          published: false,
        }),
      )
      .catch(() => {})
  }, [admin, from])

  return (
    <div class="page">
      <Back href="#/ask" label="Ask" />
      <header class="page-head">
        <h1>Questions others have asked</h1>
        <p class="lede">Answers from responders, shared with names and personal details removed.</p>
      </header>
      {offline ? <p class="group-note">You are offline. Showing the answers saved on this device.</p> : null}
      {admin && !editing ? (
        <button class="btn btn-tint" onClick={() => setEditing({ published: false })}>
          Add a question
        </button>
      ) : null}
      {editing ? (
        <FaqEditor
          item={editing}
          onDone={() => {
            setEditing(null)
            refresh()
          }}
        />
      ) : null}
      {!items ? (
        <p class="muted small">Loading…</p>
      ) : items.length ? (
        <div class="faq">
          {items.map((f) => (
            <details class="faq-item" key={f.id}>
              <summary>
                {f.question}
                {!f.published ? <span class="status status-closed"> draft</span> : null}
              </summary>
              <p class="msg-body">{f.answer}</p>
              {admin ? (
                <button class="link-btn" onClick={() => setEditing(f)}>
                  Edit
                </button>
              ) : null}
            </details>
          ))}
        </div>
      ) : (
        <p class="group-note">No answers have been shared yet.</p>
      )}
    </div>
  )
}

/* ---------- roles (admins) ---------- */

function Roles() {
  const user = useUser()
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('responder')
  const [msg, setMsg] = useState<string | null>(null)
  const [staff, setStaff] = useState<User[]>([])
  const refresh = () =>
    pb.collection('users')
      .getFullList<User>({ filter: 'role = "responder" || role = "admin"', sort: 'name' })
      .then(setStaff)
      .catch(() => {})
  useEffect(() => {
    if (roleOf(user) === 'admin') refresh()
  }, [user?.id])
  if (roleOf(user) !== 'admin') {
    return (
      <div class="page">
        <Back href="#/ask" label="Ask" />
        <p>This page is for admins.</p>
      </div>
    )
  }
  const submit = async (e: Event) => {
    e.preventDefault()
    setMsg(null)
    try {
      const r = await pb.send<{ name: string; role: Role }>('/api/ruqyah/role', { method: 'POST', body: { email, role } })
      setMsg(`${r.name || email} is now ${r.role === 'member' ? 'a member' : `a ${r.role}`}.`)
      setEmail('')
      refresh()
    } catch (err) {
      setMsg(errorText(err))
    }
  }
  return (
    <div class="page">
      <Back href="#/ask" label="Ask" />
      <header class="page-head">
        <h1>Manage responders</h1>
        <p class="lede">
          Only give the responder role to people you trust to answer from the Qur'an and Sunnah. Responders can read every
          question. The person must create an account first.
        </p>
      </header>
      <form class="sheet-card form" onSubmit={submit}>
        <label class="field">
          <span>Their account email</span>
          <input type="email" required value={email} onInput={(e) => setEmail((e.target as HTMLInputElement).value)} />
        </label>
        <label class="field">
          <span>Role</span>
          <select value={role} onChange={(e) => setRole((e.target as HTMLSelectElement).value as Role)}>
            <option value="responder">Responder: reads and answers questions</option>
            <option value="admin">Admin: also manages roles and the public list</option>
            <option value="member">Member: remove their role</option>
          </select>
        </label>
        {msg ? <p class="form-status">{msg}</p> : null}
        <button class="btn btn-primary wide">Save role</button>
      </form>
      <h2 class="section-title">Responders and admins</h2>
      <div class="group">
        {staff.map((u) => (
          <div class="setting" key={u.id}>
            <span class="setting-label">{u.name || 'Unnamed'}</span>
            <span class="muted small">{u.role}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AskRoutes({ path, query }: { path: string[]; query: URLSearchParams }) {
  switch (path[0]) {
    case 'new':
      return <NewQuestion />
    case 't':
      return <ThreadPage id={path[1]} key={path[1]} />
    case 'inbox':
      return <Inbox tab={query.get('tab') ?? 'open'} />
    case 'faq':
      return <FaqPage from={query.get('from')} />
    case 'roles':
      return <Roles />
    default:
      return <AskHome />
  }
}
