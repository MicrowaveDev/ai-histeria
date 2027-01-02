import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import Ajv from 'ajv/dist/2020.js'
import formats from 'ajv-formats'
import common from '../data/schemas/common.schema.json' with { type: 'json' }
import schema from '../data/schemas/export/snapshot.schema.json' with { type: 'json' }
import fixture from './fixtures/f1/snapshot.json' with { type: 'json' }

const ajv = new Ajv({ strict: true })
formats(ajv)
const valid = ajv.addSchema(common, 'common.schema.json').compile(schema)
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')

function check(snapshot, allowSynthetic = false) {
  assert.ok(valid(snapshot), ajv.errorsText(valid.errors))
  const { 'manifest.json': manifest, 'clock.json': clock, 'history.json': history, ...files } = snapshot
  assert.ok(allowSynthetic || !manifest.synthetic, 'synthetic snapshot')
  const payload = { ...files, 'clock.json': clock, 'history.json': history }
  assert.deepEqual(Object.keys(payload).sort(), Object.keys(manifest.files).sort(), 'inventory')
  for (const [path, value] of Object.entries(payload))
    assert.equal(digest(value), manifest.files[path], 'checksum')
  assert.equal(clock.date, manifest.date)
  for (const field of ['date', 'intensity', 'time']) assert.equal(history.at(-1)[field], clock[field])
  assert.ok(files[`statements/${clock.eventId}/${clock.statementId}.json`], 'movement')
  for (const [path, record] of Object.entries(files)) {
    if (path.startsWith('events/')) {
      assert.equal(path, `events/${record.id}.json`)
      for (const id of record.statements) assert.ok(files[`statements/${record.id}/${id}.json`])
      continue
    }
    const event = files[`events/${record.eventId}.json`]
    assert.equal(path, `statements/${record.eventId}/${record.id}.json`)
    assert.ok(event?.statements.includes(record.id) && event.participants.includes(record.speakerId), 'participant')
    assert.equal(record.documentId, event.document.id)
    assert.ok(event.document.paragraphs[record.paragraph - 1]?.includes(record.quote), 'passage')
  }
}

test('F1 permits the example only in test mode', () => {
  check(fixture, true)
  assert.throws(() => check(fixture), /synthetic snapshot/)
  const copy = structuredClone(fixture)
  copy['clock.json'].time = '00:00:00'
  assert.throws(() => check(copy, true), /checksum/)
  copy['manifest.json'].version++
  assert.throws(() => check(copy, true), /constant/)
})

test('F1 checks re-signed references, passage and required English pair', () => {
  const change = (prefix, patch) => {
    const copy = structuredClone(fixture)
    const path = Object.keys(copy).find(key => key.startsWith(prefix))
    Object.assign(copy[path], patch)
    copy['manifest.json'].files[path] = digest(copy[path])
    check(copy, true)
  }
  assert.throws(() => change('clock', { statementId: 'missing' }), /movement/)
  assert.throws(() => change('statements', { speakerId: 'missing' }), /participant/)
  assert.throws(() => change('statements', { paragraph: 1 }), /passage/)
  assert.throws(() => change('statements', { language: 'fr' }), /translation/)
  assert.throws(() => change('statements', { language: 'fr', translation: { language: 'de', text: 'Example' } }), /constant/)
  change('statements', { language: 'fr', translation: { language: 'en', text: 'Example' } })
})
