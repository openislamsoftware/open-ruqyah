import { useState } from 'preact/hooks'
import { arabicNumber, passageRef, type Passage } from '../lib/content'
import { bytesFor, downloadFiles, formatBytes, passageFiles, useCachedFiles, usePassagePlayer } from '../lib/audio'
import { useSettings } from '../lib/storage'
import { EvidenceCard, EvidenceLine, ReviewBadge } from './Badges'
import { Check, ChevronRight, Download, Play, Stop } from './Icons'

type Player = ReturnType<typeof usePassagePlayer>

const BASIS_LABEL: Record<Passage['basis'], string> = {
  textual: 'Named in authentic hadith',
  general: 'Recommended by scholars',
  quran: 'Supplication or reminder in the Qur\'an',
}

function BasisBadge({ basis }: { basis: Passage['basis'] }) {
  return <span class={`badge ${basis === 'textual' ? 'badge-blue' : 'badge-grey'}`}>{BASIS_LABEL[basis]}</span>
}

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
        <button class="btn btn-tint" onClick={() => player.start(0)}>
          <Play /> Play recitation
        </button>
      ) : (
        <button class="btn btn-tint is-playing" onClick={player.stop}>
          <Stop /> Stop
        </button>
      )}
      {isCached ? (
        <span class="audio-status">
          <Check size={14} /> Saved offline
        </span>
      ) : progress ? (
        <span class="audio-status">Downloading {progress}…</span>
      ) : (
        <button
          class="btn btn-quiet btn-sm"
          onClick={download}
          aria-label={`Save for offline, ${formatBytes(bytesFor(settings.reciter, files))}`}
          title="Save for offline"
        >
          <Download /> Save · {formatBytes(bytesFor(settings.reciter, files))}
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
    <article class="sheet-card passage">
      <header class="item-head">
        <p class="item-ref">Qur'an · {passageRef(p)}</p>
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
                  <span class="verse-no">{a.n}.</span> <Footnoted text={a.en} />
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
          <p>
            <BasisBadge basis={p.basis} />
          </p>
          <p class="small">{p.summary}</p>
          {p.evidence.map((e) => (
            <EvidenceLine id={e} key={e} />
          ))}
          <a class="more-link" href={`#/quran/${p.id}`}>
            {p.evidence.length ? 'Full hadith and sources' : 'More on this verse'} <ChevronRight size={14} />
          </a>
        </section>
      ) : (
        <>
          <section class="item-meta">
            <h3>{p.basis === 'quran' ? 'About this verse' : 'Why this is recited'}</h3>
            <p>
              <BasisBadge basis={p.basis} />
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
