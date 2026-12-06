import { useEffect, useState } from 'preact/hooks'

// localStorage can throw (private mode, blocked storage), so every access is guarded.
// Nothing stored here ever leaves the device.

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable; keep working in memory */
  }
}

export interface Settings {
  arabicSize: number // rem
  showTranslation: boolean
  showTransliteration: boolean
  reciter: string
  theme: 'system' | 'light' | 'dark'
}

const DEFAULTS: Settings = {
  arabicSize: 1.9,
  showTranslation: true,
  showTransliteration: true,
  reciter: 'alafasy',
  theme: 'system',
}

type Listener = (s: Settings) => void
let current: Settings = { ...DEFAULTS, ...load<Partial<Settings>>('settings', {}) }
const listeners = new Set<Listener>()

export function updateSettings(patch: Partial<Settings>) {
  current = { ...current, ...patch }
  save('settings', current)
  listeners.forEach((l) => l(current))
}

export function useSettings(): Settings {
  const [s, setS] = useState(current)
  useEffect(() => {
    listeners.add(setS)
    return () => {
      listeners.delete(setS)
    }
  }, [])
  return s
}

export const getSettings = () => current
