import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validator } from '../tools/src/validation/records.js'
import { checkPredictions } from '../tools/src/validation/predictions.js'

const load = dir => JSON.parse(readFileSync('tests/fixtures/synthetic/2026/12-december/2026-12-01-example-interview/' + dir + '/agi-timeline.json', 'utf8'))
const statement = load('statements')
const record = load('predictions')
const resolution = load('resolutions')
const claim = { ...record.predictions[0], modality: 'conditional' }
const outcome = resolution.outcomes[0]
const claims = (...predictions) => ({ ...record, predictions })
const results = (...outcomes) => ({ ...resolution, outcomes })

test('claims require a criterion and review date or an explanation', () => {
  const valid = validator('prediction')
  const { untestableReason, ...base } = claim
  const testable = { ...base, criterion: 'Pass the named evaluation', reviewDate: '2028-12-01' }
  assert.ok(valid(record))
  assert.ok(valid(claims(testable)))
  assert.equal(valid(claims(base)), false)
  assert.equal(valid(claims({ ...testable, untestableReason })), false)
  assert.equal(checkPredictions(statement, claims(claim)), undefined)
  assert.equal(checkPredictions(statement, claims(claim, claim)), 'duplicate-prediction')
  assert.equal(checkPredictions(statement, claims({ ...claim, documentId: 'transcript' })), 'uncited-document')
})

test('outcomes need a linked claim and cannot settle an untestable condition', () => {
  assert.ok(validator('resolution')(resolution))
  assert.equal(checkPredictions(statement, record, resolution), undefined)
  assert.equal(checkPredictions(statement, undefined, resolution), 'missing-predictions')
  assert.equal(checkPredictions(statement, record, { ...resolution, statementId: 'jobs' }), 'wrong-statement')
  assert.equal(checkPredictions(statement, record, results(outcome, outcome)), 'duplicate-outcome')
  assert.equal(checkPredictions(statement, record, results({ ...outcome, predictionId: 'other' })), 'unknown-prediction')
  for (const verdict of ['met', 'failed']) {
    assert.equal(checkPredictions(statement, claims(claim), results({ ...outcome, verdict })), 'untestable-verdict')
  }
})
