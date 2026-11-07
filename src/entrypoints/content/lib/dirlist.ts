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

export async function fetchDir(url: string): Promise<TreeNode[]> {
  try {
    const res = await fetch(url, { cache: 'no-store' })
    const html = await res.text()
    return parseDirListing(html).map((e) => ({
      ...e,
      path: resolveUrl(url, e.url),
      expanded: false,
    }))
  } catch {
    return []
  }
}

function resolveUrl(base: string, rel: string): string {
  return rel.startsWith('file:') ? rel : new URL(rel, base).href
}
