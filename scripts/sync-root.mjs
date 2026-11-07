// Copy build output (.output/chrome-mv3) into the repo root so the root
// itself is a loadable unpacked extension. Source dirs (src/, design/, ...)
// never collide with artifact names, so a plain overwrite sync is safe.
//
// Chrome rejects content scripts whose files contain raw C0 control bytes
// ("isn't UTF-8 encoded" error). The minifier can emit raw \u0001 inside
// string literals, so we rewrite those bytes to \uXXXX escapes in the build
// output BEFORE copying. Control bytes never occur inside multi-byte UTF-8
// sequences, which makes byte-level replacement safe, and outside string
// literals they would be syntax errors anyway.
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const src = '.output/chrome-mv3'
// C0 controls, C1 controls, mid-file BOM, and noncharacters (U+FFFE/U+FFFF)
// can all trip Chrome's content-script UTF-8 validator. Escape them as
// \uXXXX — semantically identical inside string/template/regex literals.
const CONTROL_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f﻿￾￿]/g
let fixed = 0

const patchFile = (p) => {
  const text = readFileSync(p).toString('utf-8')
  if (CONTROL_RE.test(text)) {
    writeFileSync(p, Buffer.from(text.replace(CONTROL_RE, (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`), 'utf-8'))
    fixed++
    console.log('escaped control chars in', p)
  }
}
const walk = (dir) => {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, name.name)
    if (name.isDirectory()) walk(p)
    else if (!name.isSymbolicLink() && /\.(js|mjs|css|html|json)$/.test(name.name)) patchFile(p)
  }
}

for (const entry of readdirSync(src, { withFileTypes: true })) {
  const p = join(src, entry.name)
  if (entry.isDirectory()) walk(p)
  else if (!entry.isSymbolicLink() && /\.(js|mjs|css|html|json)$/.test(entry.name)) patchFile(p)
}

for (const name of readdirSync(src)) {
  cpSync(join(src, name), name, { recursive: true })
}
console.log('synced build output to repo root' + (fixed ? ` (${fixed} files patched)` : ''))
