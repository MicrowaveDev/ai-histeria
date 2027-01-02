import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

export const id = '2026-12-01-example-interview'

export function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'hysteria-'))
  t.after(() => rmSync(cwd, { recursive: true }))
  const root = join(cwd, 'data')
  const source = 'tests/fixtures/synthetic'
  for (const name of ['people', 'organizations', 'sources', 'topics', 'panels', 'runs']) {
    cpSync(join(source, name), join(root, name), { recursive: true })
  }
  cpSync('data/methodology', join(root, 'methodology'), { recursive: true })
  cpSync(join(source, '2026'), join(root, 'archive/2026'), { recursive: true })
  function cli(...args) {
    const result = spawnSync(process.execPath, [resolve('tools/src/cli/hysteria.js'), ...args], { cwd, encoding: 'utf8' })
    return { status: result.status, output: JSON.parse(result.stdout || result.stderr) }
  }
  return { root, dir: join(root, 'archive/2026/12-december', id), cli }
}
