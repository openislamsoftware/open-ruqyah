import { useEffect, useState } from 'preact/hooks'
import type { FunctionComponent } from 'preact'

// The Ask section (and the PocketBase client it uses) is a separate chunk, so
// the reading part of the app stays small. It is still precached for offline.
type Props = { path: string[]; query: URLSearchParams }
let loaded: FunctionComponent<Props> | null = null

export function LazyAsk(props: Props) {
  const [C, setC] = useState(() => loaded)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (C) return
    import('./Ask')
      .then((m) => {
        loaded = m.AskRoutes
        setC(() => m.AskRoutes)
      })
      .catch(() => setFailed(true))
  }, [])
  if (C) return <C {...props} />
  return (
    <div class="page">
      <p class="muted">{failed ? 'Could not load this page. Check your connection and try again.' : 'Loading…'}</p>
    </div>
  )
}
