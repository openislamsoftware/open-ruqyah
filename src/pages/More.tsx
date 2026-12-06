import { useEffect, useState } from 'preact/hooks'
import { content } from '../lib/content'
import { allFiles, bytesFor, deleteReciterAudio, downloadFiles, formatBytes, useCachedFiles } from '../lib/audio'
import { updateSettings, useSettings, type Settings } from '../lib/storage'
import { REPO_URL } from '../config'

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
    <li class="row-between">
      <div>
        <strong>{name}</strong>
        <div class="small muted">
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
          <button class="btn btn-ghost" onClick={download}>
            Download all
          </button>
        ) : null}
        {have > 0 && !progress ? (
          <button class="btn btn-ghost" onClick={() => deleteReciterAudio(id)} aria-label={`Delete saved audio for ${name}`}>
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
  return (
    <p class="small muted">
      This app is using {usage} on your device.
      {persisted === false ? ' Your browser may clear it if space runs low; installing the app (Add to Home Screen) helps keep it.' : ''}
    </p>
  )
}

export function More() {
  const s = useSettings()
  const set = (patch: Partial<Settings>) => updateSettings(patch)
  return (
    <div class="page">
      <h1>More</h1>

      <section class="card">
        <h2>Reading</h2>
        <label class="field">
          <span>
            Arabic text size <span class="muted small">({Math.round((s.arabicSize / 1.9) * 100)}%)</span>
          </span>
          <input
            type="range"
            min="1.4"
            max="3.2"
            step="0.1"
            value={s.arabicSize}
            onInput={(e) => set({ arabicSize: Number((e.target as HTMLInputElement).value) })}
          />
        </label>
        <p class="arabic" lang="ar" dir="rtl" style={{ fontSize: `${s.arabicSize}rem` }}>
          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </p>
        <label class="check">
          <input type="checkbox" checked={s.showTranslation} onChange={() => set({ showTranslation: !s.showTranslation })} />
          Show English meaning
        </label>
        <label class="check">
          <input
            type="checkbox"
            checked={s.showTransliteration}
            onChange={() => set({ showTransliteration: !s.showTransliteration })}
          />
          Show transliteration of supplications
        </label>
        <label class="field">
          <span>Theme</span>
          <select value={s.theme} onChange={(e) => set({ theme: (e.target as HTMLSelectElement).value as Settings['theme'] })}>
            <option value="system">Match my device</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </section>

      <section class="card">
        <h2>Recitation audio</h2>
        <p class="small">
          Text works fully offline. Audio is optional: it plays from the internet, or you can save it to your device
          once and listen offline.
        </p>
        <label class="field">
          <span>Reciter</span>
          <select value={s.reciter} onChange={(e) => set({ reciter: (e.target as HTMLSelectElement).value })}>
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
        <StorageUsage />
      </section>

      <nav class="list">
        <a class="card list-item" href="#/contribute">
          <h3>Suggest content or a correction</h3>
          <p class="muted">Works offline. No account needed to write a suggestion.</p>
        </a>
        <a class="card list-item" href="#/about">
          <h3>About, sources and licences</h3>
          <p class="muted">Where every text comes from, and how it is reviewed.</p>
        </a>
        <a class="card list-item" href={REPO_URL} target="_blank" rel="noopener noreferrer">
          <h3>Source code ↗</h3>
          <p class="muted">Free and open source. Contributions welcome.</p>
        </a>
      </nav>
    </div>
  )
}
