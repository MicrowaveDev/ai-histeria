import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import Ajv from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const read = path => JSON.parse(readFileSync(path, 'utf8'))
const ajv = addFormats(new Ajv({ strict: true }))
const validEvent = ajv.compile(read('data/schemas/event.schema.json'))
const validDocument = ajv.compile(read('data/schemas/document.schema.json'))
const path = '2026/12-december/2026-12-01-example-interview'
const root = 'tests/fixtures/synthetic/' + path
const event = read(root + '/event.json')
const documents = readdirSync(root + '/documents').map(name => ({
  name, data: read(root + '/documents/' + name)
}))
const original = documents.find(d => d.data.id === 'original').data

function rejects(validate, data, keyword, field) {
  assert.equal(validate(data), false)
  assert.equal(validate.errors[0].keyword, keyword)
  assert.equal(validate.errors[0].instancePath, field)
}

test('event v1 accepts optional lists and both date bases', () => {
  const { tags, organizations, ...minimal } = event
  assert.ok(validEvent({ ...minimal, dateBasis: 'publication', date: original.publishedAt }))
  assert.ok(validEvent({ ...event, date: '2024-02-29' }))
  rejects(validEvent, { ...event, date: '2026-02-31' }, 'format', '/date')
  rejects(validEvent, { ...event, version: '1' }, 'const', '/version')
  rejects(validEvent, { ...event, title: '  ' }, 'pattern', '/title')
  rejects(validEvent, { ...event, documents: [] }, 'additionalProperties', '')
  rejects(validEvent, { ...event, dateBasis: 'git' }, 'enum', '/dateBasis')
})

test('documents retain individual publication dates, links and explicit provenance', () => {
  assert.equal(documents.length, 2)
  const transcript = documents.find(d => d.data.id === 'transcript').data
  assert.equal(transcript.primary, false)
  assert.equal(original.primary, true)
  assert.notEqual(transcript.url, original.url)
  assert.notEqual(transcript.publishedAt, original.publishedAt)
  rejects(validDocument, { ...original, publishedAt: '2026-02-29' }, 'format', '/publishedAt')
  rejects(validDocument, { ...original, sourceId: '../podcast' }, 'pattern', '/sourceId')
  rejects(validDocument, { ...original, url: 'http://example.org' }, 'pattern', '/url')
  rejects(validDocument, { ...original, primary: 1 }, 'type', '/primary')
})

function keys(entries) {
  const ids = new Set()
  return entries.flatMap(({ path, event, documents }) => {
    assert.ok(validEvent(event))
    assert.ok(!ids.has(event.id), 'duplicate event')
    ids.add(event.id)
    const [year, month] = event.date.split('-')
    const name = new Date(event.date).toLocaleString('en', { month: 'long', timeZone: 'UTC' })
    assert.equal(path, year + '/' + month + '-' + name.toLowerCase() + '/' + event.id, 'event path')
    assert.ok(documents.length, 'missing document')
    const local = new Set()
    return documents.map(({ name, data }) => {
      assert.ok(validDocument(data))
      assert.ok(!local.has(data.id), 'duplicate document')
      local.add(data.id)
      assert.equal(name, data.id + '.json', 'document stem')
      return event.id + '/documents/' + data.id
    })
  })
}

const entry = { path, event, documents }

test('local IDs allow reuse across events and several primary documents', () => {
  const id = event.id + '-2'
  const other = { path: path + '-2', event: { ...event, id },
    documents: documents.map(d => ({ ...d, data: { ...d.data, primary: true } })) }
  assert.equal(keys([entry, other]).length, 4)
  assert.throws(() => keys([{ ...entry, documents: [...documents, documents[0]] }]), /duplicate document/)
  assert.throws(() => keys([{ ...entry, documents: [{ name: 'wrong.json', data: original }] }]), /document stem/)
  assert.throws(() => keys([{ ...entry, documents: [] }]), /missing document/)
})

test('a year correction preserves keys and ignores publication dates', () => {
  const moved = { ...entry, path: '2027/01-january/' + event.id, event: { ...event, date: '2027-01-02' } }
  assert.deepEqual(keys([moved]), keys([entry]))
  assert.throws(() => keys([{ ...moved, path }]), /event path/)
  assert.throws(() => keys([entry, moved]), /duplicate event/)
})
