// Smoke test for the markdown rendering pipeline (no browser needed).
// Usage: pnpm test
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'
import { defaultPreferences } from '~/shared/defaults'

// DOMPurify needs a DOM at import time
const dom = new JSDOM('<html><body></body></html>')
;(globalThis as any).window = dom.window
;(globalThis as any).document = dom.window.document
;(globalThis as any).DOMPurify = undefined

const sample = await readFile(new URL('../../test-docs/demo.md', import.meta.url), 'utf8')

const { createRenderer } = await import('~/entrypoints/content/lib/md')
const { render } = createRenderer(defaultPreferences)
const res = render(sample)

const checks: [string, boolean][] = [
  ['headings extracted', res.headings.length >= 10],
  ['heading slugs', res.headings.some((h) => h.slug.includes('%'))],
  ['katex inline', res.html.includes('katex')],
  ['code block', res.html.includes('mdr-code-block')],
  ['hljs highlight', res.html.includes('hljs-keyword')],
  ['mermaid placeholder', res.html.includes('data-mermaid-id') && res.mermaidBlocks.length === 1],
  ['task list', res.html.includes('task-list-item')],
  ['ins markup', res.html.includes('<ins>')],
  ['mark markup', res.html.includes('<mark>')],
  ['deflist', res.html.includes('<dl>')],
  ['emoji', res.html.includes('🎉')],
  ['sanitized (no script)', !res.html.includes('<script>')],
]

const fm = render('---\ntitle: test\n---\n\n# Hello')
checks.push(['front matter captured', fm.frontMatter.includes('title')])

let failed = 0
for (const [name, ok] of checks) {
  if (!ok) { failed++; console.error(`FAIL  ${name}`) }
}
console.log(failed ? `${failed}/${checks.length} checks failed` : `all ${checks.length} checks passed`)
process.exit(failed ? 1 : 0)
