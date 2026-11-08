import type { DirEntry, TreeNode } from './types'

// Chrome file:// directory pages emit calls like:
// addRow("name","url-encoded",isdir,size,"size_str",mtime,"date_str");
const ADD_ROW_RE = /addRow\("(.*?)",\s*"(.*?)",\s*(\d+),\s*(\d+),\s*"([^"]*)",\s*(\d+),\s*"(.*?)"\);/g

export function parseDirListing(html: string): DirEntry[] {
  const entries: DirEntry[] = []
  for (const m of html.matchAll(ADD_ROW_RE)) {
    const name = decodeURIComponent(m[1]!)
    const isDir = m[3] === '1'
    if (name === '.' || name === '..' || name.startsWith('../')) continue
    entries.push({
      name: isDir ? name.replace(/\/$/, '') : name,
      url: m[2]!,
      isDir,
      size: Number(m[4]),
      mtime: Number(m[6]),
    })
  }
  return entries.sort((a, b) => (Number(b.isDir) - Number(a.isDir)) || a.name.localeCompare(b.name))
}

export class DirListError extends Error {}

// The directory page's listing HTML must be captured before the original
// document is cleared during setup; fetchDir parses it instead of fetching.
let currentDirHtml = ''
export function setCurrentDirHtml(html: string) {
  currentDirHtml = html
}

/**
 * Get the entries of a file:// directory.
 * On the directory page itself the listing HTML is already in the DOM —
 * parse the captured HTML (fetching a file:// URL may be blocked). Otherwise
 * fetch the directory page and parse the response.
 */
export async function fetchDir(url: string): Promise<TreeNode[]> {
  let html: string
  let source: string
  if (isCurrentDirUrl(url)) {
    html = currentDirHtml
    source = 'dom'
  } else {
    html = (await fetchDirHtml(url)) ?? ''
    source = 'fetch'
    if (!html) throw new DirListError(`读取失败（fetch 返回空）`)
  }
  const entries = parseDirListing(html)
  if (!entries.length) {
    // surface what we actually got so failures are diagnosable
    throw new DirListError(
      `解析到 0 行（source=${source}, len=${html.length}, addRow出现=${(html.match(/addRow/g) ?? []).length}次）`,
    )
  }
  return entries.map((e) => ({
    ...e,
    path: resolveUrl(url, e.url),
    expanded: false,
  }))
}

function isCurrentDirUrl(url: string): boolean {
  const here = location.href
  return here === url || here === url.replace(/\/$/, '')
}

/**
 * Read a directory page's HTML. Try the background service worker first
 * (extension origin, honors the "allow access to file URLs" toggle); fall
 * back to a direct fetch for http(s) directories.
 */
async function fetchDirHtml(url: string): Promise<string | null> {
  if (url.startsWith('file:')) {
    const text = await browser.runtime.sendMessage({ type: 'fetch-dir', url }).catch(() => null)
    if (typeof text === 'string' && text) return text
    return null
  }
  try {
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) return null
    return await res.text()
  } catch (e) {
    console.warn('[markdown-sider] cannot read directory', url, e)
    return null
  }
}

function resolveUrl(base: string, rel: string): string {
  return rel.startsWith('file:') ? rel : new URL(rel, base).href
}
