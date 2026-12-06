import { useEffect, useState } from 'preact/hooks'
import { useRoute } from './lib/router'
import { load, save, useSettings } from './lib/storage'
import { Home } from './pages/Home'
import { CollectionPage, DuaPage, PassagePage } from './pages/Items'
import { GuideIndex, GuideStep } from './pages/Guide'
import { ArticlePage, Library } from './pages/Library'
import { More } from './pages/More'
import { Contribute } from './pages/Contribute'
import { About, DISCLAIMER } from './pages/About'
import { NotFound } from './pages/NotFound'
import { UpdateBanner } from './components/UpdateBanner'

const TABS = [
  { href: '#/', label: 'Ruqyah', match: ['', 'c', 'quran', 'dua'], icon: '۞' },
  { href: '#/guide', label: 'Guide', match: ['guide'], icon: '➊' },
  { href: '#/learn', label: 'Learn', match: ['learn'], icon: '❖' },
  { href: '#/more', label: 'More', match: ['more', 'contribute', 'about'], icon: '☰' },
]

function FirstRun({ onAccept }: { onAccept: () => void }) {
  return (
    <div class="overlay" role="dialog" aria-modal="true" aria-labelledby="first-run-title">
      <div class="card dialog">
        <p class="arabic center" lang="ar" dir="rtl">
          بِسْمِ ٱللَّهِ
        </p>
        <h2 id="first-run-title">Before you start</h2>
        <ul>
          {DISCLAIMER.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <button class="btn btn-primary wide" onClick={onAccept}>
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
    case 'guide':
      return b ? <GuideStep id={b} /> : <GuideIndex />
    case 'learn':
      return b ? <ArticlePage slug={b} /> : <Library />
    case 'more':
      return <More />
    case 'contribute':
      return <Contribute page={query.get('page')} />
    case 'about':
      return <About />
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
  return (
    <>
      <a class="skip" href="#main">
        Skip to content
      </a>
      <main id="main">
        <Page />
      </main>
      <nav class="tabbar" aria-label="Main">
        {TABS.map((t) => {
          const active = t.match.includes(section)
          return (
            <a href={t.href} class={`tab${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined} key={t.href}>
              <span class="tab-icon" aria-hidden="true">
                {t.icon}
              </span>
              <span>{t.label}</span>
            </a>
          )
        })}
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
