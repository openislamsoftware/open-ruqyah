import { useEffect, useState } from 'preact/hooks'

export interface Route { path: string[]; query: URLSearchParams }

function parse(): Route {
  const raw = location.hash.replace(/^#\/?/, '')
  const [p, q = ''] = raw.split('?')
  return { path: p.split('/').filter(Boolean).map(decodeURIComponent), query: new URLSearchParams(q) }
}

// One shared route for the whole app, so a navigation is a single state change
// that can be wrapped in a single view transition.
let current = parse()
const listeners = new Set<(r: Route) => void>()

type Direction = 'forward' | 'back' | 'fade'
type Order = (from: Route, to: Route) => Direction | null
let customOrder: Order | null = null

/** Lets the app decide the direction between two pages of the same depth (e.g. guide steps). */
export const setRouteOrder = (fn: Order) => {
  customOrder = fn
}

function direction(from: Route, to: Route): Direction {
  const custom = customOrder?.(from, to)
  if (custom) return custom
  if (to.path.length > from.path.length) return 'forward'
  if (to.path.length < from.path.length) return 'back'
  return 'fade'
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function apply(next: Route) {
  current = next
  listeners.forEach((l) => l(next))
}

/** Resolves once Preact has rendered the pending state change. */
const rendered = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

function onHashChange() {
  const next = parse()
  const root = document.documentElement
  const update = async () => {
    apply(next)
    await rendered()
    window.scrollTo(0, 0)
  }
  if (!document.startViewTransition || reducedMotion()) {
    void update()
    return
  }
  root.dataset.nav = direction(current, next)
  const t = document.startViewTransition(update)
  t.finished.finally(() => {
    delete root.dataset.nav
  })
}

let listening = false

export function useRoute(): Route {
  const [route, setRoute] = useState(current)
  useEffect(() => {
    listeners.add(setRoute)
    if (!listening) {
      listening = true
      window.addEventListener('hashchange', onHashChange)
    }
    return () => {
      listeners.delete(setRoute)
    }
  }, [])
  return route
}

export const navigate = (hash: string) => {
  location.hash = hash
}

/** The stable id of the current page, used to target content suggestions. */
export const pageId = (route: Route) => (route.path.length ? route.path.join('/') : 'home')
