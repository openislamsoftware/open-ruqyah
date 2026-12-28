import { nativeReviews, openReviews } from '../lib/storeReview'
import { reviewNote } from '../lib/reviewCore'
import { useEffect, useState } from 'preact/hooks'
import { content } from '../lib/content'
import { allFiles, bytesFor, deleteReciterAudio, downloadFiles, formatBytes, useCachedFiles } from '../lib/audio'
import { updateSettings, useSettings, type Settings } from '../lib/storage'
import { REPO_URL } from '../config'
import { ChevronRight, External } from '../components/Icons'

function ReciterRow({ id, name }: { id: string; name: string }) {
  const files = allFiles()
  const cached = useCachedFiles(id)
  const have = files.filter((f) => cached.has(f)).length
  const [progress, setProgress] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const download = async () => {
    setError(null)
    try {
      await downloadFiles(id, files, (d, t) => setProgress(`${d} / ${t}`))
    } catch (e) {
      setError(navigator.onLine ? (e as Error).message : 'You are offline. Connect to download.')
    }
    setProgress(null)
  }

  return (
    <li class="setting reciter-row">
      <div class="row-text">
        <strong>{name}</strong>
        <div class="row-meta">
          {have === files.length
            ? `All ${files.length} verses saved`
            : `${have} of ${files.length} verses saved · ${formatBytes(bytesFor(id, files))} in total`}
        </div>
        {error ? <div class="error small">{error}</div> : null}
      </div>
      <div class="row">
        {progress ? (
          <span class="small muted">Downloading {progress}…</span>
        ) : have < files.length ? (
          <button class="btn btn-tint btn-sm" onClick={download}>
            Download all
          </button>
        ) : null}
        {have > 0 && !progress ? (
          <button class="btn btn-quiet btn-sm" onClick={() => deleteReciterAudio(id)} aria-label={`Delete saved audio for ${name}`}>
            Delete
          </button>
        ) : null}
      </div>
    </li>
  )
}

function StorageUsage() {
  const [usage, setUsage] = useState<string | null>(null)
  const [persisted, setPersisted] = useState<boolean | null>(null)
  useEffect(() => {
    navigator.storage?.estimate?.().then((e) => e.usage != null && setUsage(formatBytes(e.usage)))
    navigator.storage?.persisted?.().then(setPersisted)
  }, [])
  if (!usage) return null
  // The Android and iOS apps keep their files, so the browser wording is for the web only.
  const isNative = document.documentElement.classList.contains('native')
  return (
    <p class="group-note">
      This app is using {usage} on your device.
      {persisted === false && !isNative ? ' Your browser may clear it if space runs low; installing the app (Add to Home Screen) helps keep it.' : ''}
    </p>
  )
}

export function More() {
  const s = useSettings()
  const set = (patch: Partial<Settings>) => updateSettings(patch)
  return (
    <div class="page">
      <header class="page-head">
        <h1>More</h1>
      </header>

      <section class="settings">
        <h2 class="group-title">Reading</h2>
        <div class="group">
          <div class="setting setting-block">
            <label class="field">
              <span class="setting-label">
                Arabic text size <span class="setting-value">{Math.round((s.arabicSize / 1.9) * 100)}%</span>
              </span>
              <input
                type="range"
                min="1.4"
                max="3.2"
                step="0.1"
                value={s.arabicSize}
                style={{ '--fill': `${((s.arabicSize - 1.4) / 1.8) * 100}%` }}
                onInput={(e) => set({ arabicSize: Number((e.target as HTMLInputElement).value) })}
              />
            </label>
            <p class="arabic size-preview" lang="ar" dir="rtl" style={{ fontSize: `${s.arabicSize}rem` }}>
              بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
            </p>
          </div>
          <label class="setting">
            <span class="setting-label">Show English meaning</span>
            <input
              class="switch"
              type="checkbox"
              role="switch"
              checked={s.showTranslation}
              onChange={() => set({ showTranslation: !s.showTranslation })}
            />
          </label>
          <label class="setting">
            <span class="setting-label">Show transliteration of supplications</span>
            <input
              class="switch"
              type="checkbox"
              role="switch"
              checked={s.showTransliteration}
              onChange={() => set({ showTransliteration: !s.showTransliteration })}
            />
          </label>
          <label class="setting">
            <span class="setting-label">Theme</span>
            <select
              class="select-inline"
              value={s.theme}
              onChange={(e) => set({ theme: (e.target as HTMLSelectElement).value as Settings['theme'] })}
            >
              <option value="system">Match my device</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
        </div>
      </section>

      <section class="settings">
        <h2 class="group-title">Recitation audio</h2>
        <div class="group">
          <label class="setting">
            <span class="setting-label">Reciter</span>
            <select class="select-inline" value={s.reciter} onChange={(e) => set({ reciter: (e.target as HTMLSelectElement).value })}>
              {content.reciters.map((r) => (
                <option value={r.id} key={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <ul class="plain">
            {content.reciters.map((r) => (
              <ReciterRow id={r.id} name={r.name} key={r.id} />
            ))}
          </ul>
        </div>
        <p class="group-note">
          Text works fully offline. Audio is optional: it plays from the internet, or you can save it to your device
          once and listen offline.
        </p>
        <StorageUsage />
      </section>

      {nativeReviews && (
        <section class="settings">
          <div class="group">
            <div class="setting setting-block">
              <p class="muted">{reviewNote(Date.now())}</p>
              <button class="btn btn-tint" type="button" onClick={openReviews}>Rate Open Ruqyah</button>
            </div>
          </div>
        </section>
      )}
      <nav class="group" aria-label="Project">
        <a class="group-row" href="#/contribute">
          <span class="row-text">
            <h3>Suggest content or a correction</h3>
            <p class="muted">Works offline. No account needed to write a suggestion.</p>
          </span>
          <ChevronRight />
        </a>
        <a class="group-row" href="#/about">
          <span class="row-text">
            <h3>About, sources and licences</h3>
            <p class="muted">Where every text comes from, and how it is reviewed.</p>
          </span>
          <ChevronRight />
        </a>
        <a class="group-row" href={REPO_URL} target="_blank" rel="noopener noreferrer">
          <span class="row-text">
            <h3>Source code</h3>
            <p class="muted">Free and open source. Contributions welcome.</p>
          </span>
          <External size={16} />
        </a>
      </nav>
    </div>
  )
}
