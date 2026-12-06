import { useEffect, useRef, useState } from 'preact/hooks'
import { content, type Passage, type Reciter } from './content'

// Recitation audio is optional. Files are fetched from the reciter's source only
// when the user asks, stored in Cache Storage on their device, and played from a
// Blob so playback works offline on every browser (including Safari, which
// struggles with range requests served from a cache).

const cacheName = (reciterId: string) => `ruqyah-audio-${reciterId}`
const pad = (n: number) => String(n).padStart(3, '0')

export const audioFile = (surah: number, ayah: number) => `${pad(surah)}${pad(ayah)}.mp3`
export const reciterById = (id: string): Reciter => content.reciters.find((r) => r.id === id) ?? content.reciters[0]
const urlFor = (r: Reciter, file: string) => `${r.baseUrl}${file}`

export const passageFiles = (p: Passage) => p.ayahs.map((a) => audioFile(p.surah, a.n))

export function bytesFor(reciterId: string, files: string[]) {
  const sizes = content.audioManifest[reciterId] ?? {}
  return files.reduce((sum, f) => sum + (sizes[f] ?? 0), 0)
}

export const allFiles = () => [...new Set(content.passages.flatMap(passageFiles))]

export const formatBytes = (b: number) =>
  b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`

const hasCaches = () => typeof caches !== 'undefined'

export async function cachedFiles(reciterId: string): Promise<Set<string>> {
  if (!hasCaches()) return new Set()
  const cache = await caches.open(cacheName(reciterId))
  const keys = await cache.keys()
  return new Set(keys.map((k) => k.url.split('/').pop() ?? ''))
}

let persistAsked = false

export async function downloadFiles(
  reciterId: string,
  files: string[],
  onProgress?: (done: number, total: number) => void,
) {
  if (!hasCaches()) throw new Error('This browser cannot store audio for offline use.')
  if (!persistAsked && navigator.storage?.persist) {
    persistAsked = true
    navigator.storage.persist().catch(() => {})
  }
  const r = reciterById(reciterId)
  const cache = await caches.open(cacheName(reciterId))
  const have = await cachedFiles(reciterId)
  let done = 0
  for (const f of files) {
    if (!have.has(f)) {
      const res = await fetch(urlFor(r, f), { mode: 'cors' })
      // Only a complete 200 response is stored; partial (206) responses are not.
      if (res.status !== 200) throw new Error(`Download failed (${res.status}) for ${f}`)
      await cache.put(urlFor(r, f), res)
    }
    done++
    onProgress?.(done, files.length)
  }
  notifyChange()
}

export async function deleteReciterAudio(reciterId: string) {
  if (hasCaches()) await caches.delete(cacheName(reciterId))
  notifyChange()
}

async function sourceFor(reciterId: string, file: string): Promise<string | null> {
  const r = reciterById(reciterId)
  if (hasCaches()) {
    const cache = await caches.open(cacheName(reciterId))
    const hit = await cache.match(urlFor(r, file))
    if (hit) return URL.createObjectURL(await hit.blob())
  }
  // Not downloaded: stream from the source if online.
  return navigator.onLine ? urlFor(r, file) : null
}

// --- change notification so download badges stay in sync across components ---
const changeListeners = new Set<() => void>()
const notifyChange = () => changeListeners.forEach((l) => l())

export function useCachedFiles(reciterId: string) {
  const [files, setFiles] = useState<Set<string>>(new Set())
  useEffect(() => {
    let live = true
    const refresh = () => cachedFiles(reciterId).then((s) => live && setFiles(s))
    refresh()
    changeListeners.add(refresh)
    return () => {
      live = false
      changeListeners.delete(refresh)
    }
  }, [reciterId])
  return files
}

/** Plays a passage ayah by ayah. Only one passage plays at a time. */
let stopActive: (() => void) | null = null

export function usePassagePlayer(p: Passage, reciterId: string) {
  const [playing, setPlaying] = useState<number | null>(null) // index of ayah playing
  const [error, setError] = useState<string | null>(null)
  const audio = useRef<HTMLAudioElement | null>(null)
  const objectUrl = useRef<string | null>(null)

  const cleanup = () => {
    audio.current?.pause()
    audio.current = null
    if (objectUrl.current?.startsWith('blob:')) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current = null
  }

  const stop = () => {
    cleanup()
    setPlaying(null)
    if (stopActive === stop) stopActive = null
  }

  const playIndex = async (i: number) => {
    cleanup()
    if (i >= p.ayahs.length) return stop()
    const src = await sourceFor(reciterId, audioFile(p.surah, p.ayahs[i].n))
    if (!src) {
      setError('Audio not downloaded. Connect to the internet once and tap "Download for offline".')
      return stop()
    }
    setError(null)
    objectUrl.current = src
    const el = new Audio(src)
    audio.current = el
    el.onended = () => playIndex(i + 1)
    el.onerror = () => {
      setError('Could not play this recitation.')
      stop()
    }
    setPlaying(i)
    try {
      await el.play()
    } catch {
      setError('Playback was blocked. Tap play again.')
      stop()
    }
  }

  const start = (from = 0) => {
    if (stopActive && stopActive !== stop) stopActive()
    stopActive = stop
    playIndex(from)
  }

  useEffect(() => stop, [p.id, reciterId])

  return { playing, error, start, stop }
}
