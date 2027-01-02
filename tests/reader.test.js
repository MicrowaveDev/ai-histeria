import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, renameSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { readArchive } from '../tools/src/repository/archive.js'
import { readRecord } from '../tools/src/repository/json.js'
import { fixture, id } from './archive.js'

test('show returns linked records and resolves the original ID after moving', t => {
  const { root, dir, cli } = fixture(t)
  const { status, output } = cli('show', id, '--json')
  assert.equal(status, 0)
  assert.equal(output.documents.length, 2)
  assert.equal(output.statements.length, 2)
  assert.equal(output.assessments[0].activeRevisionId, 'first')
  assert.equal(output.participants[1].roles.length, 1)
  const path = join(dir, 'event.json')
  const event = JSON.parse(readFileSync(path))
  delete event.tags
  delete event.organizations
  event.date = '2027-01-02'
  writeFileSync(path, JSON.stringify(event))
  const month = join(root, 'archive/2027/01-january')
  mkdirSync(month, { recursive: true })
  renameSync(dir, join(month, id))
  const moved = cli('show', id).output.event
  assert.deepEqual([moved.tags, moved.organizations, moved.relatedEventIds], [[], [], []])
  assert.equal(moved.date, event.date)
  assert.equal(cli('show', 'absent').output.code, 'event-not-found')
})

test('diagnostics retain the file and decoded key even inside an array', t => {
  const { dir, cli } = fixture(t)
  const path = join(dir, 'event.json')
  writeFileSync(path, String.raw`{"rows":[{"id":1},{"id":1,"\u0069d":2}]}`)
  const { status, output } = cli('show', id)
  assert.equal(status, 1)
  assert.equal(output.code, 'duplicate-key')
  assert.equal(output.field, 'rows.1.id')
  assert.equal(basename(output.path), 'event.json')
  for (const [raw, code] of [[Buffer.from([255]), 'invalid-utf8'], ['{"a":1,}', 'invalid-json'],
    ['{/* comment */}', 'invalid-json'], ['{"a":[{"id":1},{"id":1}]}', 'schema-required']]) {
    writeFileSync(path, raw)
    assert.throws(() => readRecord(path, 'event'), { code, path })
  }
})

test('archive traversal rejects symlinked directories and files', t => {
  const { dir, root } = fixture(t)
  const link = join(root, 'archive/link')
  symlinkSync(dir, link)
  assert.throws(() => readArchive(root), { code: 'unexpected-file' })
  unlinkSync(link)
  symlinkSync(join(dir, 'event.json'), join(dir, 'documents/link.json'))
  assert.throws(() => readArchive(root), { code: 'unexpected-file' })
})
