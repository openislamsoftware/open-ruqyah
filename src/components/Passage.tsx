import { useState } from 'preact/hooks'
import { arabicNumber, passageRef, type Passage } from '../lib/content'
import { bytesFor, downloadFiles, formatBytes, passageFiles, useCachedFiles, usePassagePlayer } from '../lib/audio'
import { useSettings } from '../lib/storage'
import { EvidenceCard, EvidenceLine, ReviewBadge } from './Badges'

type Player = ReturnType<typeof usePassagePlayer>

/** Shows QuranEnc's inline footnote markers such as "[1]" as superscripts, text unchanged. */
function Footnoted({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[\d+\])/).map((part, i) =>
        /^\[\d+\]$/.test(part) ? <sup key={i}>{part.slice(1, -1)}</sup> : part,
      )}
    </>
  )
}

function AudioBar({ p, player }: { p: Passage; player: Player }) {
  const settings = useSettings()
  const files = passageFiles(p)
  const cached = useCachedFiles(settings.reciter)
  const isCached = files.every((f) => cached.has(f))
  const [progress, setProgress] = useState<string | null>(null)
  const [dlError, setDlError] = useState<string | null>(null)

  const download = async () => {
    setDlError(null)
    try {
      await downloadFiles(settings.reciter, files, (d, t) => setProgress(`${d}/${t}`))
    } catch (e) {
      setDlError(navigator.onLine ? (e as Error).message : 'You are offline. Connect to the internet to download.')
    }
    setProgress(null)
  }

  return (
    <div class="audio-bar">
      {player.playing === null ? (
        <button class="btn" onClick={() => player.start(0)}>
          ▶ Play recitation
        </button>
      ) : (
        <button class="btn" onClick={player.stop}>
          ■ Stop
        </button>
      )}
      {isCached ? (
        <span class="muted small">✓ Saved for offline</span>
      ) : progress ? (
        <span class="muted small">Downloading {progress}…</span>
      ) : (
        <button class="btn btn-ghost" onClick={download}>
          ⤓ Save for offline · {formatBytes(bytesFor(settings.reciter, files))}
        </button>
      )}
      {player.error || dlError ? <p class="error small">{player.error || dlError}</p> : null}
    </div>
  )
}

export function PassageView({ p, compact = false }: { p: Passage; compact?: boolean }) {
  const settings = useSettings()
  const player = usePassagePlayer(p, settings.reciter)
  return (
    <article class="card passage">
      <header class="item-head">
        <p class="eyebrow">Qur'an · {passageRef(p)}</p>
        <h2>{compact ? <a href={`#/quran/${p.id}`}>{p.title}</a> : p.title}</h2>
      </header>
      <AudioBar p={p} player={player} />
      <div class="ayahs">
        {p.ayahs.map((a, i) => (
          <div class={`ayah${player.playing === i ? ' ayah-playing' : ''}`} key={a.n}>
            {a.split ? (
              <p class="arabic basmalah" lang="ar" dir="rtl" style={{ fontSize: `${settings.arabicSize * 0.8}rem` }}>
                {a.ar.slice(0, a.split)}
              </p>
            ) : null}
            <p class="arabic" lang="ar" dir="rtl" style={{ fontSize: `${settings.arabicSize}rem` }}>
              {a.ar.slice(a.split)} <span class="ayah-no">﴿{arabicNumber(a.n)}﴾</span>
            </p>
            {settings.showTranslation ? (
              <>
                <p class="translation">
                  <span class="muted">{a.n}.</span> <Footnoted text={a.en} />
                </p>
                {!compact && a.notes ? (
                  <details class="footnotes small">
                    <summary>Translator's notes</summary>
                    <p class="pre">{a.notes.trim()}</p>
                  </details>
                ) : null}
              </>
            ) : null}
          </div>
        ))}
      </div>
      {compact ? (
        <section class="item-meta">
          <p class="small">
            <span class={`badge ${p.basis === 'textual' ? 'badge-blue' : 'badge-grey'}`}>
              {p.basis === 'textual' ? 'Named in authentic hadith' : 'Recommended by scholars'}
            </span>{' '}
            {p.summary}
          </p>
          {p.evidence.map((e) => (
            <EvidenceLine id={e} key={e} />
          ))}
          <a class="more-link small" href={`#/quran/${p.id}`}>
            Full hadith and sources →
          </a>
        </section>
      ) : (
        <>
          <section class="item-meta">
            <h3>Why this is recited</h3>
            <p>
              <span class={`badge ${p.basis === 'textual' ? 'badge-blue' : 'badge-grey'}`}>
                {p.basis === 'textual' ? 'Named in authentic hadith' : 'Recommended by scholars'}
              </span>
            </p>
            <p>{p.summary}</p>
            {p.evidence.map((e) => (
              <EvidenceCard id={e} key={e} defaultOpen />
            ))}
          </section>
          <p>
            <ReviewBadge review={p.review} />
          </p>
        </>
      )}
    </article>
  )
}
