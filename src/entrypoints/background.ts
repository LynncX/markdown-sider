import { defaultPreferences } from '~/shared/defaults'

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(async () => {
    const { preferences } = await browser.storage.local.get('preferences')
    if (!preferences) await browser.storage.local.set({ preferences: defaultPreferences })
  })

  // Content scripts run with the page's (null) origin and cannot fetch file://
  // URLs; the service worker can, once the user grants file URL access.
  browser.runtime.onMessage.addListener((msg: { type?: string; url?: string }, _sender, respond: (r: unknown) => void) => {
    if (msg?.type !== 'fetch-dir' || !msg.url) return
    fetch(msg.url, { cache: 'no-store' })
      .then(async (res) => {
        // file:// responses may come back with status 0 even on success
        const text = res.ok || res.status === 0 ? await res.text().catch(() => '') : ''
        if (!text) console.warn('[markdown-sider] fetch-dir: status', res.status, 'type', res.type, 'url', msg.url)
        respond(text || null)
      })
      .catch((e) => {
        console.warn('[markdown-sider] background fetch failed for', msg.url, e)
        respond(null)
      })
    return true // async response
  })
})
