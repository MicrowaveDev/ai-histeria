import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validator } from '../tools/src/validation/records.js'
import { hash, checkTranslation, assessmentHash, checkAssessment } from '../tools/src/validation/editorial.js'

const read = file => JSON.parse(readFileSync(file + '.json', 'utf8'))
const root = 'tests/fixtures/synthetic/2026/12-december/2026-12-01-example-interview/'
const event = read(root + 'event')
const statement = read(root + 'statements/agi-timeline')
const document = read(root + 'documents/original')
const inputs = { event, statement, documents: new Map([['original', document]]) }
const assessment = read(root + 'assessments/agi-timeline')
const method = read('data/methodology/v0')
const check = (record, data = inputs) => checkAssessment(record, data, new Map([['v0', method]]))

test('translations bind the original revision independently of key order', () => {
  const passage = { ...statement, language: 'fr' }
  const translation = { version: 1, statementId: passage.id, targetLanguage: 'en',
    statementHash: hash(passage), translation: statement.quote }
  assert.ok(validator('translation')(translation))
  assert.equal(checkTranslation(statement), undefined)
  assert.equal(checkTranslation(passage), 'missing-translation')
  assert.equal(checkTranslation(passage, translation), undefined)
  assert.equal(checkTranslation({ ...passage, context: 'Correction' }, translation), 'stale-translation')
  assert.equal(hash(Object.fromEntries(Object.entries(passage).reverse())), hash(passage))
})

test('v0 validates every axis and recomputes the sum', () => {
  assert.ok(validator('methodology')(method))
  assert.ok(validator('assessment')(assessment))
  assert.equal(check(assessment), undefined)
  const copy = structuredClone(assessment)
  const revision = copy.revisions[0]
  revision.total++
  assert.equal(check(copy), 'incorrect-total')
  revision.scores.scope.value = 26
  assert.equal(check(copy), 'score-out-of-range')
  delete revision.scores.emotionalIntensity
  assert.equal(validator('assessment')(copy), false)
})

test('audit history is retained while active inputs track only cited material', () => {
  const first = assessment.revisions[0]
  assert.equal(assessmentHash({ ...inputs, event: { ...event, relatedEventIds: [] } }, first), first.inputHash)
  const old = { ...first, id: 'old', inputHash: hash('previous') }
  assert.equal(check({ ...assessment, revisions: [old, first] }), undefined)
  assert.equal(check({ ...assessment, revisions: [first, first] }), 'duplicate-revision')
  assert.equal(check({ ...assessment, activeRevisionId: 'absent' }), 'unknown-revision')
  assert.equal(check(assessment, { ...inputs, documents: new Map([['original', { ...document, url: 'https://example.org/edit' }]]) }), 'stale-assessment')
  assert.equal(assessmentHash({ ...inputs, sibling: 'another quote' }, first), first.inputHash)
  assert.notEqual(assessmentHash({ ...inputs, translation: { translation: 'An update' } }, first), first.inputHash)
})
