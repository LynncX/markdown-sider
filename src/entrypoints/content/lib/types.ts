export interface DirEntry {
  name: string
  url: string
  isDir: boolean
  size: number
  mtime: number
}

export interface TreeNode extends DirEntry {
  path: string // absolute url of the entry
  children?: TreeNode[]
  expanded?: boolean
}

const MD_EXTS = ['.md', '.mdx', '.mkd', '.markdown']

export function isMarkdownFile(name: string): boolean {
  const lower = name.toLowerCase()
  return MD_EXTS.some((ext) => lower.endsWith(ext)) || lower.endsWith('.txt')
}

export function filterMarkdown(nodes: TreeNode[]): TreeNode[] {
  return nodes.filter((n) => n.isDir || isMarkdownFile(n.name))
}
