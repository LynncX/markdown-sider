import { defaultPreferences } from '~/shared/defaults'

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(async () => {
    const { preferences } = await browser.storage.local.get('preferences')
    if (!preferences) await browser.storage.local.set({ preferences: defaultPreferences })
  })
})
