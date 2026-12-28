import { AppReview } from '@capawesome/capacitor-app-review'
import { Capacitor } from '@capacitor/core'
import { useEffect, useState } from 'preact/hooks'
import { initialReview, readReview, recordVisit, reviewTrip, type ReviewPage } from './reviewCore'

const key = 'store-review-v1'
export const nativeReviews = Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('AppReview')

function read() {
  const raw = localStorage.getItem(key)
  return raw === null ? initialReview : readReview(JSON.parse(raw))
}

export async function openReviews() {
  try {
    await AppReview.openAppStore({ appId: '6846971159' })
  } catch {
    window.alert('Couldn’t open the store. Please try again later.')
    return
  }
  try {
    localStorage.setItem(key, JSON.stringify({ ...initialReview, asked: true }))
  } catch { /* The manual link also works without storage. */ }
}

export function useStoreReview(page: ReviewPage) {
  const [trip] = useState(reviewTrip)
  useEffect(() => {
    if (!nativeReviews || import.meta.env.DEV) return
    let timer: number | undefined
    const cancel = () => window.clearTimeout(timer)
    const visibility = () => {
      cancel()
      trip(!document.hidden && page === 'feature' ? 'feature' : 'skip', Date.now())
    }
    if (trip(document.hidden ? 'skip' : page, Date.now())) {
      try {
        const state = read()
        if (state.asked) return
        const { next, eligible } = recordVisit(state, new Date().toDateString())
        localStorage.setItem(key, JSON.stringify(next))
        if (eligible) timer = window.setTimeout(() => {
          if (document.hidden || document.querySelector('[role="dialog"], dialog[open]') ||
              document.activeElement?.matches('input, textarea, select, [contenteditable]')) return
          try {
            if (read().asked) return
            localStorage.setItem(key, JSON.stringify({ ...next, asked: true }))
            void AppReview.requestReview().catch(() => {})
          } catch { /* Skip the request if the marker can't be saved. */ }
        }, 2000)
      } catch { return }
    }
    document.addEventListener('visibilitychange', visibility)
    document.addEventListener('pointerdown', cancel, true)
    document.addEventListener('keydown', cancel, true)
    return () => {
      cancel()
      document.removeEventListener('visibilitychange', visibility)
      document.removeEventListener('pointerdown', cancel, true)
      document.removeEventListener('keydown', cancel, true)
    }
  }, [page, trip])
}
