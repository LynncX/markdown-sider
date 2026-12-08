import { defaultPreferences, type Preferences } from '~/shared/defaults'
import { setupPage } from './setup'
import './style/markdown.css'
import './style/layout.css'
import './style/themes/github.css'
import './style/themes/lightmind.css'
import './style/themes/bloom-ink.css'
import './style/themes/maple.css'
import 'katex/dist/katex.min.css'
import '~/shared/global-themes.css'

const MD_CONTENT_TYPES = ['text/plain', 'text/markdown', 'text/x-markdown', 'text/md', 'text/mkd', 'text/mdx']

export default defineContentScript({
  matches: [
    '*://*/*.md', '*://*/*.mdx', '*://*/*.mkd', '*://*/*.markdown', '*://*/*.txt',
    '*://*/*.MD', '*://*/*.MDX', '*://*/*.MKD', '*://*/*.MARKDOWN', '*://*/*.TXT',
    '*://*/*.md?*', '*://*/*.mdx?*', '*://*/*.mkd?*', '*://*/*.markdown?*', '*://*/*.txt?*',
    'file://*/*.md', 'file://*/*.mdx', 'file://*/*.mkd', 'file://*/*.markdown', 'file://*/*.txt',
    'file://*/*.MD', 'file://*/*.MDX', 'file://*/*.MKD', 'file://*/*.MARKDOWN', 'file://*/*.TXT',
    'file://*/', 'file:///',
  ],
  runAt: 'document_start',
  async main() {
    document.addEventListener('DOMContentLoaded', async () => {
      const { preferences } = await browser.storage.local.get('preferences')
      const prefs = { ...defaultPreferences, ...(preferences ?? {}) } as Preferences
      if (!prefs.enable) return

      const isFolderUrl = location.protocol === 'file:' && location.pathname.endsWith('/')
      const contentType = document.contentType
      const isMd = MD_CONTENT_TYPES.includes(contentType)
      if (isFolderUrl) {
        if (prefs.enableFolderUrl) setupPage('folder', prefs)
        return
      }
      if (!isMd) return
      if (!prefs.enableTxtExt && contentType === 'text/plain') return
      setupPage('file', prefs)
    })
  },
})
