import test from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fixture, id } from './archive.js'
import { readArchive, show } from '../tools/src/repository/archive.js'
import { validateArchive } from '../tools/src/validation/archive.js'
import { hash } from '../tools/src/validation/editorial.js'

function edit(path, changes) {
  const data = { ...JSON.parse(readFileSync(path)), ...changes }
  writeFileSync(path, JSON.stringify(data))
  return data
}

function both(cli, code) {
  const full = cli('validate', '--json')
  assert.deepEqual(cli('validate', '--changed'), full)
  assert.equal(full.status, code ? 1 : 0)
  if (code) {
    assert.equal(full.output.code, code)
    assert.ok(full.output.path)
    assert.ok(full.output.field)
  } else assert.equal(full.output.valid, true)
  return full.output
}

test('both validation modes follow deletions outside the changed directory', t => {
  const { root, dir, cli } = fixture(t)
  assert.deepEqual(both(cli), { valid: true, events: 1, statements: 2, warnings: [] })
  const file = join(dir, 'documents/original.json')
  const raw = readFileSync(file)
  unlinkSync(file)
  both(cli, 'missing-document')
  writeFileSync(file, raw)
  unlinkSync(join(root, 'people/example-guest.json'))
  both(cli, 'unknown-participant')
})

test('cross-year corrections preserve local keys and surface stale assessments', t => {
  const { root, dir, cli } = fixture(t)
  const before = readArchive(root).events[0]
  edit(join(dir, 'event.json'), { date: '2027-01-02' })
  both(cli, 'event-path')
  const month = join(root, 'archive/2027/01-january')
  mkdirSync(month, { recursive: true })
  renameSync(dir, join(month, id))
  assert.equal(both(cli).warnings[0].code, 'stale-assessment')
  const after = readArchive(root).events[0]
  assert.equal(after.event.id, before.event.id)
  assert.deepEqual(after.documents, before.documents)
  assert.deepEqual(after.statements, before.statements)
  cpSync(after.path, dir, { recursive: true })
  both(cli, 'duplicate-event')
})

test('publication fallback needs supporting evidence and allows multiple originals', t => {
  const { dir, root } = fixture(t)
  const file = join(dir, 'event.json')
  edit(file, { dateBasis: 'publication' })
  assert.throws(() => validateArchive(readArchive(root)), { code: 'missing-publication' })
  edit(file, { date: '2026-12-03' })
  edit(join(dir, 'documents/transcript.json'), { primary: true })
  assert.equal(validateArchive(readArchive(root)).valid, true)
})

test('document stems and duplicate IDs are checked before references', t => {
  const { dir, root } = fixture(t)
  const check = () => validateArchive(readArchive(root))
  const original = join(dir, 'documents/original.json')
  const wrong = join(dir, 'documents/another.json')
  cpSync(original, wrong)
  assert.throws(check, { code: 'duplicate-document' })
  unlinkSync(original)
  assert.throws(check, { code: 'document-stem' })
  unlinkSync(wrong)
  unlinkSync(join(dir, 'documents/transcript.json'))
  assert.throws(check, { code: 'missing-document' })
})

test('local IDs are reusable and potential duplicate quotes are flagged separately', t => {
  const { dir, root } = fixture(t)
  cpSync(dir, dir + '-2', { recursive: true })
  edit(join(dir + '-2', 'event.json'), { id: id + '-2', relatedEventIds: [id] })
  const result = validateArchive(readArchive(root))
  assert.equal(result.events, 2)
  assert.equal(result.warnings.filter(w => w.code === 'possible-duplicate').length, 2)
  edit(join(dir, 'event.json'), { relatedEventIds: [id + '-unknown'] })
  assert.throws(() => validateArchive(readArchive(root)), { code: 'invalid-related-event' })
})

test('translation errors block both modes and fresh pairs resolve', t => {
  const { dir, cli } = fixture(t)
  const path = join(dir, 'statements/jobs.json')
  const passage = edit(path, { language: 'es' })
  both(cli, 'missing-translation')
  mkdirSync(join(dir, 'translations/en'), { recursive: true })
  writeFileSync(join(dir, 'translations/en/jobs.json'), JSON.stringify({
    version: 1, statementId: passage.id, targetLanguage: 'en', translation: passage.quote, statementHash: hash(passage)
  }))
  both(cli)
  edit(path, { context: 'Corrected context.' })
  both(cli, 'stale-translation')
  unlinkSync(path)
  both(cli, 'orphan-record')
})

test('registry and run dependencies survive full and changed checks', t => {
  const { root, dir, cli } = fixture(t)
  edit(join(root, 'runs/example-run.json'), { revisionId: 'absent' })
  both(cli, 'unknown-panel-revision')
  edit(join(root, 'runs/example-run.json'), { revisionId: 'pilot' })
  edit(join(dir, 'documents/original.json'), { sourceId: 'missing' })
  both(cli, 'unknown-source')
  cpSync(join(root, 'topics/agi.json'), join(root, 'topics/other.json'))
  both(cli, 'duplicate-id')
})

test('show combines event and statement tags without changing hash inputs', t => {
  const { root } = fixture(t)
  const archive = readArchive(root)
  const group = archive.events[0]
  group.statements.get('jobs').tags = ['work', 'agi']
  delete group.statements.get('agi-timeline').tags
  const before = hash([...group.statements.values()])
  const { statements } = show(archive, id)
  assert.deepEqual(statements.find(s => s.id === 'jobs').tags, ['agi', 'work'])
  assert.deepEqual(statements.find(s => s.id === 'agi-timeline').tags, ['agi'])
  assert.equal(hash([...group.statements.values()]), before)
})
