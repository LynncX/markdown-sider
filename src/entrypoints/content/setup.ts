import { createApp } from 'vue'
import type { Preferences } from '~/shared/defaults'
import App from './App.vue'
import { createRenderer } from './lib/md'
import { setCurrentDirHtml } from './lib/dirlist'

export function setupPage(kind: 'file' | 'folder', prefs: Preferences) {
  const rawText = kind === 'file' ? getRawText() : ''
  if (kind === 'file' && !rawText) return

  // capture before the original document is cleared
  if (kind === 'folder') setCurrentDirHtml(document.body?.innerHTML ?? '')

  prepDocument(kind)

  const root = document.createElement('div')
  root.id = 'mdr-root'
  document.body.replaceChildren(root)

  const app = createApp(App, { kind, rawText, prefs })
  app.mount(root)
}

function getRawText(): string {
  const pre = document.body?.querySelector('pre')
  return pre?.textContent ?? ''
}

function prepDocument(kind: 'file' | 'folder') {
  document.title = decodeURIComponent(location.pathname.split('/').filter(Boolean).pop() ?? '') || 'Markdown Sider'
  const meta = document.createElement('meta')
  meta.setAttribute('charset', 'utf-8')
  document.head.prepend(meta)
  const ref = document.createElement('meta')
  ref.name = 'referrer'
  ref.content = 'no-referrer'
  document.head.appendChild(ref)
  const favicon = document.createElement('link')
  favicon.rel = 'icon'
  favicon.href = browser.runtime.getURL('/icon/128.png')
  document.head.appendChild(favicon)
}

export { createRenderer }
