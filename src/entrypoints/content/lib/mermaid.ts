export async function renderMermaidBlocks(blocks: string[], theme?: string) {
  if (!blocks.length) return
  const mermaid = (await import('mermaid')).default
  const resolved = theme === 'auto'
    ? (document.documentElement.dataset.mdrTheme === 'dark' ? 'dark' : 'default')
    : theme
  mermaid.initialize({ startOnLoad: false, theme: resolved as any, securityLevel: 'strict' })
  for (let i = 0; i < blocks.length; i++) {
    const el = document.querySelector(`[data-mermaid-id="mdr-mermaid-${i}"]`)
    if (!el) continue
    try {
      const { svg } = await mermaid.render(`mdr-mermaid-svg-${i}`, blocks[i]!)
      el.innerHTML = svg
    } catch (e) {
      const pre = el.querySelector('.mdr-mermaid-src') as HTMLElement | null
      if (pre) pre.style.display = 'block'
    }
  }
}
