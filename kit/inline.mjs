#!/usr/bin/env node
// Inlines kit/system-kit.js into HTML pages between <!-- lab-kit:start --> and <!-- lab-kit:end -->,
// producing completely standalone, single-file interactive 3D+2D explainers.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const kitPath = resolve(here, 'system-kit.js')
const kit = readFileSync(kitPath, 'utf8')
const args = process.argv.slice(2)
const link = args.includes('--link')

for (const f of args.filter((a) => !a.startsWith('--'))) {
  const src = readFileSync(f, 'utf8')
  const re = /<!-- lab-kit:start -->[\s\S]*?<!-- lab-kit:end -->/
  if (!re.test(src)) {
    console.error(`${f}: no lab-kit markers found`)
    process.exitCode = 1
    continue
  }
  const block = link
    ? `<!-- lab-kit:start -->\n<script type="module" src="${relative(dirname(resolve(f)), kitPath)}"></script>\n<!-- lab-kit:end -->`
    : `<!-- lab-kit:start -->\n<script type="module">\n${kit.replace(/<\/script/gi, '<\\/script')}\n</script>\n<!-- lab-kit:end -->`
  writeFileSync(f, src.replace(re, () => block))
  console.log(`${link ? 'linked' : 'inlined'} system-kit into ${f}`)
}
