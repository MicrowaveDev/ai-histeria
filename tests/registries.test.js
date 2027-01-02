import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validator } from '../tools/src/validation/records.js'
import { rolesAt, checkPerson, checkSource, checkDocument, checkParticipants, checkTags } from '../tools/src/validation/registries.js'

function load(kind, file) {
  const record = JSON.parse(readFileSync('tests/fixtures/synthetic/' + file + '.json', 'utf8'))
  assert.ok(validator(kind)(record))
  return record
}

const guest = load('person', 'people/example-guest')
const host = load('person', 'people/example-host')
const lab = load('organization', 'organizations/example-lab')
const source = load('source', 'sources/example-podcast')
const topic = load('topic', 'topics/agi')
const organizations = new Set([lab.id])
const sources = new Map([[source.id, source]])

test('roles include both endpoints and can remain open', () => {
  assert.equal(checkPerson(guest, organizations), undefined)
  assert.equal(checkPerson(guest, new Set()), 'unknown-organization')
  assert.deepEqual(rolesAt(guest, '2027-01-01'), guest.roles)
  const role = { ...guest.roles[0], end: '2026-12-01' }
  const person = { ...guest, roles: [role] }
  for (const day of [role.start, role.end]) assert.deepEqual(rolesAt(person, day), [role])
  for (const day of ['2025-12-31', '2026-12-02']) assert.deepEqual(rolesAt(person, day), [])
  role.end = '2025-01-01'
  assert.equal(checkPerson(person, organizations), 'invalid-role-dates')
})

test('source rules compare origins and material types', () => {
  const doc = load('document', '2026/12-december/2026-12-01-example-interview/documents/original')
  assert.equal(checkSource(source, organizations), undefined)
  assert.equal(checkSource(source, new Set()), 'unknown-publisher')
  assert.equal(checkSource({ ...source, origins: ['https://example.org/page'] }, organizations), 'invalid-origin')
  assert.equal(checkDocument(doc, sources), undefined)
  assert.equal(checkDocument(doc, new Map()), 'unknown-source')
  assert.equal(checkDocument({ ...doc, type: 'post' }, sources), 'disallowed-type')
  for (const url of ['https://example.org.fake.org', 'https://example.org:9000']) {
    assert.equal(checkDocument({ ...doc, url }, sources), 'disallowed-origin')
  }
})

test('registry IDs resolve in the correct collection', () => {
  const event = load('event', '2026/12-december/2026-12-01-example-interview/event')
  const registries = { people: new Set([guest.id, host.id]), organizations, topics: new Set([topic.id]) }
  assert.equal(checkParticipants(event, registries), undefined)
  assert.equal(checkParticipants({ ...event, participants: [lab.id] }, registries), 'unknown-participant')
  assert.equal(checkParticipants({ ...event, organizations: [host.id] }, registries), 'unknown-organization')
  assert.equal(checkTags({ tags: [guest.id] }, registries.topics), 'unknown-topic')
})
