import MarkdownIt from 'markdown-it'
import { full as emoji } from 'markdown-it-emoji'
import sup from 'markdown-it-sup'
import sub from 'markdown-it-sub'
import mark from 'markdown-it-mark'
import taskLists from 'markdown-it-task-lists'
import deflist from 'markdown-it-deflist'
import toc from 'markdown-it-table-of-contents'
import frontMatter from 'markdown-it-front-matter'
import katex from 'katex'
import hljs from 'highlight.js/lib/common'
import DOMPurify from 'dompurify'

type MD = InstanceType<typeof MarkdownIt>
import type { Preferences } from '~/shared/defaults'

export interface RenderResult {
  html: string
  frontMatter: string
  headings: Heading[]
  mermaidBlocks: string[]
}

export interface Heading {
  level: number
  text: string
  slug: string
}

function slugify(text: string): string {
  return encodeURIComponent(text.trim().toLowerCase().replace(/\s+/g, '-'))
}

function headingCollector(headings: Heading[]) {
  return (state: any) => {
    const tokens = state.tokens
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== 'heading_open') continue
      const level = Number(tokens[i].tag.slice(1))
      const text = tokens[i + 1]?.content ?? ''
      const slug = tokens[i].attrGet('id') ?? slugify(text)
      headings.push({ level, text, slug })
    }
  }
}

export function createRenderer(prefs: Preferences) {
  const md = new MarkdownIt({ html: true, linkify: prefs.plugins.linkify.enable, typographer: prefs.plugins.typographer.enable })
  const headings: Heading[] = []
  const mermaidBlocks: string[] = []
  let fmText = ''

  md.core.ruler.push('mdr_collect_headings', headingCollector(headings))

  const p = prefs.plugins
  if (p.frontMatter.enable) md.use(frontMatter, (fm: string) => { fmText = fm })
  if (p.emoji.enable) md.use(emoji)
  if (p.sup.enable) md.use(sup)
  if (p.sub.enable) md.use(sub)
  if (p.ins.enable) useIns(md)
  if (p.mark.enable) md.use(mark)
  if (p.breaks.enable) md.set({ breaks: true })
  if (p.taskLists.enable) md.use(taskLists, p.taskLists.options as object)
  if (p.deflist.enable) md.use(deflist)
  if (p.toc.enable) md.use(toc, p.toc.options as object)
  if (p.katex.enable) useKatex(md, p.katex.options as any)
  if (p.mermaid.enable) useMermaid(md, mermaidBlocks)

  const render = (src: string): RenderResult => {
    headings.length = 0
    mermaidBlocks.length = 0
    fmText = ''
    const raw = md.render(src)
    const html = DOMPurify.sanitize(raw, { ADD_ATTR: ['data-mermaid', 'data-line'] })
    return { html, frontMatter: fmText, headings: [...headings], mermaidBlocks: [...mermaidBlocks] }
  }

  return { md, render }
}

// ++text++ -> <ins>text</ins>
function useIns(md: MD) {
  md.inline.ruler.after('emphasis', 'mdr_ins', (state: any, silent: boolean) => {
    const src = state.src
    const start = state.pos
    if (src.slice(start, start + 2) !== '++') return false
    const end = src.indexOf('++', start + 2)
    if (end < 0) return false
    if (!silent) {
      const openTok = state.push('ins_open', 'ins', 1)
      const textTok = state.push('text', '', 0)
      textTok.content = src.slice(start + 2, end)
      state.push('ins_close', 'ins', -1)
      void openTok
    }
    state.pos = end + 2
    return true
  })
}

function useKatex(md: MD, opts: { throwOnError?: boolean; bareBlocks?: boolean }) {
  const renderKatex = (tex: string, display: boolean) => {
    try {
      return katex.renderToString(tex, { displayMode: display, throwOnError: opts.throwOnError ?? false })
    } catch {
      return `<code class="mdr-katex-error">${md.utils.escapeHtml(tex)}</code>`
    }
  }
  md.inline.ruler.after('escape', 'mdr_katex_inline', (state: any, silent: boolean) => {
    const src = state.src
    const start = state.pos
    if (src[start] !== '$' || src[start + 1] === '$') return false
    const end = src.indexOf('$', start + 1)
    if (end < 0 || end === start + 1) return false
    if (!silent) {
      const token = state.push('html_inline', '', 0)
      token.content = renderKatex(src.slice(start + 1, end), false)
    }
    state.pos = end + 1
    return true
  })
  md.block.ruler.before('fence', 'mdr_katex_block', (state: any, startLine: number, endLine: number, silent: boolean) => {
    const start = state.bMarks[startLine]! + state.tShift[startLine]!
    const firstLine = state.src.slice(start, state.eMarks[startLine])
    if (!firstLine.startsWith('$$')) return false
    let line = startLine
    let body = ''
    let found = false
    while (line < endLine) {
      const lineStart = state.bMarks[line]! + state.tShift[line]!
      const lineText = state.src.slice(lineStart, state.eMarks[line])
      if (line > startLine && lineText.trimEnd().endsWith('$$')) { found = true; body += '\n' + lineText.trimEnd().slice(0, -2); break }
      body += (line > startLine ? '\n' : '') + (line === startLine ? firstLine.slice(2) : lineText)
      line++
    }
    if (!found && line >= endLine) return false
    if (silent) return true
    const token = state.push('html_block', '', 0)
    token.content = renderKatex(body.trim(), true)
    state.line = line + 1
    return true
  })
}

function useMermaid(md: MD, blocks: string[]) {
  md.renderer.rules.fence = (tokens, idx) => {
    const token = tokens[idx]!
    const lang = token.info.trim().split(/\s+/)[0]
    if (lang === 'mermaid') {
      const id = `mdr-mermaid-${blocks.length}`
      blocks.push(token.content)
      return `<div class="mdr-mermaid-block" data-mermaid-id="${id}"><pre class="mdr-mermaid-src">${md.utils.escapeHtml(token.content)}</pre></div>`
    }
    let codeHtml: string
    if (lang && hljs.getLanguage(lang)) {
      try {
        codeHtml = hljs.highlight(token.content, { language: lang }).value
      } catch {
        codeHtml = md.utils.escapeHtml(token.content)
      }
    } else {
      codeHtml = md.utils.escapeHtml(token.content)
    }
    const langClass = lang ? ` class="hljs language-${md.utils.escapeHtml(lang)}"` : ' class="hljs"'
    return `<pre class="mdr-code-block"><code${langClass}>${codeHtml}</code></pre>`
  }
}
