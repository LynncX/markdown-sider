import type { Preferences } from '~/shared/defaults'

export function setupTheme(getPrefs: () => Preferences) {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const apply = () => {
    const prefs = getPrefs()
    const mode = prefs.pageTheme === 'auto' ? (media.matches ? 'dark' : 'light') : prefs.pageTheme
    const html = document.documentElement
    html.dataset.mdrGlobalTheme = prefs.globalTheme
    html.dataset.mdrTheme = mode
    html.dataset.mdrStyle = prefs.globalTheme === 'classic' ? prefs.pageStyle : 'default'
    html.dataset.mdrCodeBlockTheme = mode === 'dark' ? prefs.codeBlockNightTheme : prefs.codeBlockDayTheme
    html.style.fontSize = TEXT_SIZE_MAP[prefs.textSize] ?? '16px'
  }
  media.addEventListener('change', apply)
  apply()
  return {
    cycleTheme() {
      const order = ['light', 'dark', 'auto'] as const
      const cur = order.indexOf(getPrefs().pageTheme as any)
      const next = order[(cur + 1) % order.length]
      browser.storage.local.set({ preferences: { ...getPrefs(), pageTheme: next } })
      apply()
    },
  }
}

const TEXT_SIZE_MAP: Record<string, string> = {
  Tiny: '12px',
  Small: '14px',
  Normal: '16px',
  Large: '18px',
  'X-Large': '20px',
  'XX-Large': '24px',
}
