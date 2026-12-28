import { useEffect, useRef, useState } from 'preact/hooks'
import { useStoreReview } from './lib/storeReview'
import { setRouteOrder, useRoute } from './lib/router'
import { content } from './lib/content'
import { load, save, useSettings } from './lib/storage'
import { Home } from './pages/Home'
import { CollectionPage, DuaPage, PassagePage } from './pages/Items'
import { GuideIndex, GuideStep, ProgrammeIndex, ProgrammeStep } from './pages/Guide'
import { BooksPage } from './pages/Books'
import { ArticlePage, Library } from './pages/Library'
import { More } from './pages/More'
import { Contribute } from './pages/Contribute'
import { About, DISCLAIMER } from './pages/About'
import { FaqPage } from './pages/Faq'
import { DuasPage } from './pages/Duas'
import { NotFound } from './pages/NotFound'
import { UpdateBanner } from './components/UpdateBanner'
import { AskIcon, BookIcon, MoreIcon, StarMark, StepsIcon } from './components/Icons'
import { API_URL } from './config'
import { LazyAsk } from './pages/LazyAsk'

const TABS = [
  { href: '#/', label: 'Ruqyah', match: ['', 'c', 'quran', 'dua', 'duas'], Icon: StarMark },
  { href: '#/guide', label: 'Guide', match: ['guide', 'programme'], Icon: StepsIcon },
  { href: '#/learn', label: 'Learn', match: ['learn', 'faq', 'books'], Icon: BookIcon },
  ...(API_URL ? [{ href: '#/ask', label: 'Ask', match: ['ask'], Icon: AskIcon }] : []),
  { href: '#/more', label: 'More', match: ['more', 'contribute', 'about'], Icon: MoreIcon },
]

const tabOf = (section = '') => TABS.findIndex((t) => t.match.includes(section))

// Page transitions: switching tabs cross-fades, guide steps slide in reading
// order, and everything else pushes or pops by depth (the router's default).
setRouteOrder((from, to) => {
  if (tabOf(from.path[0]) !== tabOf(to.path[0])) return 'fade'
  if (from.path[0] === 'guide' && to.path[0] === 'guide' && from.path[1] && to.path[1]) {
    const i = (id: string) => content.guide.steps.findIndex((s) => s.id === id)
    return i(to.path[1]) >= i(from.path[1]) ? 'forward' : 'back'
  }
  return null
})

function FirstRun({ onAccept }: { onAccept: () => void }) {
  const sheet = useRef<HTMLDivElement>(null)
  const [closing, setClosing] = useState(false)
  useEffect(() => sheet.current?.focus({ preventScroll: true }), [])
  // Let the sheet slide away before it is removed (skipped with reduced motion).
  const accept = () => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return onAccept()
    setClosing(true)
    setTimeout(onAccept, 260)
  }
  return (
    <div class={`overlay${closing ? ' is-closing' : ''}`} role="dialog" aria-modal="true" aria-labelledby="first-run-title">
      <div class="sheet" ref={sheet} tabIndex={-1}>
        <span class="sheet-grabber" aria-hidden="true" />
        <p class="arabic sheet-arabic" lang="ar" dir="rtl">
          بِسْمِ ٱللَّهِ
        </p>
        <h2 id="first-run-title">Before you start</h2>
        <ul class="sheet-points">
          {DISCLAIMER.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <button class="btn btn-primary btn-lg wide" onClick={accept}>
          I understand
        </button>
      </div>
    </div>
  )
}

function Page() {
  const { path, query } = useRoute()
  const [a, b] = path
  switch (a) {
    case undefined:
      return <Home />
    case 'c':
      return <CollectionPage id={b} />
    case 'quran':
      return <PassagePage id={b} />
    case 'dua':
      return <DuaPage id={b} />
    case 'duas':
      return <DuasPage />
    case 'guide':
      return b ? <GuideStep id={b} /> : <GuideIndex />
    case 'programme':
      return b ? <ProgrammeStep id={b} /> : <ProgrammeIndex />
    case 'books':
      return <BooksPage />
    case 'learn':
      return b ? <ArticlePage slug={b} /> : <Library />
    case 'more':
      return <More />
    case 'contribute':
      return <Contribute page={query.get('page')} />
    case 'faq':
      return <FaqPage open={b} />
    case 'about':
      return <About />
    case 'ask':
      return API_URL ? <LazyAsk path={path.slice(1)} query={query} /> : <NotFound />
    default:
      return <NotFound />
  }
}

export function App() {
  const { path } = useRoute()
  const settings = useSettings()
  const [accepted, setAccepted] = useState(() => load('accepted-notice', false))

  useEffect(() => {
    const root = document.documentElement
    if (settings.theme === 'system') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', settings.theme)
  }, [settings.theme])

  const section = path[0] ?? ''
  useStoreReview(!accepted ? 'skip' : !section ? 'home' :
    ['c', 'quran', 'dua', 'duas', 'guide', 'programme', 'learn', 'faq', 'books'].includes(section) ? 'feature' : 'skip')
  return (
    <>
      <a class="skip" href="#main">
        Skip to content
      </a>
      <main id="main">
        <Page />
      </main>
      <nav class="tabbar" aria-label="Main">
        <div class="tabbar-inner" style={{ '--tab-i': Math.max(0, tabOf(section)), '--tabs': TABS.length }}>
          <span class="tab-pill" aria-hidden="true" />
          {TABS.map((t) => {
            const active = t.match.includes(section)
            return (
              <a href={t.href} class={`tab${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined} key={t.href}>
                <span class="tab-icon">
                  <t.Icon />
                </span>
                <span class="tab-label">{t.label}</span>
              </a>
            )
          })}
        </div>
      </nav>
      <UpdateBanner />
      {accepted ? null : (
        <FirstRun
          onAccept={() => {
            save('accepted-notice', true)
            setAccepted(true)
          }}
        />
      )}
    </>
  )
}
