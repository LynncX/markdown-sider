import type { Preferences } from '~/shared/defaults'

// Poll-fetch the document; exponential backoff on failure (2^n s, cap 30s); pause when hidden.
export function setupAutoRefresh(tick: () => void | Promise<void>, prefs: Preferences) {
  if (!prefs.refresh) return () => {}
  let timer: ReturnType<typeof setTimeout>
  let failures = 0
  let stopped = false

  const schedule = () => {
    const base = Math.max(0.5, prefs.refreshInterval) * 1000
    const delay = failures ? Math.min(30, 2 ** failures) * 1000 : base
    timer = setTimeout(run, delay)
  }
  const run = async () => {
    if (stopped) return
    if (document.hidden) { schedule(); return }
    try {
      await tick()
      failures = 0
    } catch {
      failures++
    }
    schedule()
  }
  schedule()
  return () => { stopped = true; clearTimeout(timer) }
}
