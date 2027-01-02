import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { checkStatement, validator } from '../tools/src/validation/records.js'

const root = 'tests/fixtures/synthetic/2026/12-december/2026-12-01-example-interview/'
const read = file => JSON.parse(readFileSync(root + file, 'utf8'))
const event = read('event.json')
const guest = read('statements/agi-timeline.json')
const host = read('statements/jobs.json')
const valid = validator('statement')
const check = record => checkStatement(record, event, new Set(['original']))
const withLocator = locator => ({ ...guest, references: [{ documentId: 'original', locator }] })

test('different speakers cite the same local document', () => {
  assert.notEqual(guest.speakerId, host.speakerId)
  for (const record of [guest, host]) {
    assert.ok(valid(record))
    assert.equal(check(record), undefined)
  }
  assert.equal(check({ ...guest, speakerId: 'outsider' }), 'unknown-speaker')
  assert.equal(checkStatement(guest, event, new Set()), 'missing-document')
  assert.equal(valid({ ...guest, language: undefined }), false)
  assert.equal(valid.errors[0].params.missingProperty, 'language')
  assert.equal(valid({ ...guest, references: [] }), false)
  assert.equal(valid.errors[0].keyword, 'minItems')
})

test('locators use ordered seconds or one-based paragraphs', () => {
  assert.ok(valid(withLocator({ type: 'paragraph', number: 1 })))
  assert.ok(valid(withLocator({ type: 'timestamp', start: 0, end: 0.5 })))
  for (const locator of [{ type: 'paragraph', number: 0 }, { type: 'paragraph', number: 1, start: 2 },
    { type: 'timestamp', start: -1, end: 2 }]) {
    assert.equal(valid(withLocator(locator)), false)
    assert.equal(valid.errors.at(-1).keyword, 'oneOf')
  }
  for (const end of [1, 2]) {
    assert.equal(check(withLocator({ type: 'timestamp', start: 2, end })), 'invalid-interval')
  }
})
