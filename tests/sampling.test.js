import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validator } from '../tools/src/validation/records.js'
import { checkPanel, checkRun, verifiedKeys } from '../tools/src/validation/sampling.js'

const read = file => JSON.parse(readFileSync('tests/fixtures/synthetic/' + file + '.json', 'utf8'))
const panel = read('panels/example-panel')
const revision = panel.revisions[0]
const run = read('runs/example-run')
const { sourceId, statementKeys: [key] } = run.checks[0]
const root = '2026/12-december/2026-12-01-example-interview/'
const statement = read(root + 'statements/agi-timeline')
const documents = new Map([['original', read(root + 'documents/original')]])
const panels = new Map([[panel.id, panel]])
const statements = new Map([[key, { statement, documents }]])
const check = changes => checkRun({ ...run, ...changes }, panels, statements)

test('each scheduled source has one explicit outcome, retries preserve counts', () => {
  const valid = validator('run')
  assert.ok(valid(run))
  assert.equal(check({}), undefined)
  for (const result of [{ status: 'empty' }, { status: 'failed', reason: 'Timeout' },
    { status: 'missed', reason: 'No operator' }]) {
    const checks = [{ sourceId, ...result }]
    assert.ok(valid({ ...run, checks }))
    assert.equal(check({ checks }), undefined)
  }
  assert.equal(valid({ ...run, checks: [{ sourceId, status: 'missed' }] }), false)
  assert.equal(check({ checks: [] }), 'missing-source-check')
  assert.equal(check({ checks: [...run.checks, ...run.checks] }), 'unexpected-source-check')
  assert.deepEqual([...verifiedKeys([run, { ...run, id: 'retry' }])], [key])
})

test('verified statements belong to the checked source and panel period', () => {
  assert.ok(validator('panel')(panel))
  const registry = { people: new Set(revision.people), sources: new Set([sourceId]) }
  assert.equal(checkPanel(panel, registry), undefined)
  assert.equal(checkPanel(panel, { ...registry, people: new Set() }), 'unknown-panel-member')
  assert.equal(checkPanel(panel, { ...registry, sources: new Set() }), 'unknown-panel-source')
  assert.equal(check({ date: '2027-01-01' }), 'outside-panel-period')
  assert.equal(check({ revisionId: 'old' }), 'unknown-panel-revision')
  assert.equal(checkRun(run, panels, new Map()), 'unknown-statement')
  const verify = match => checkRun(run, panels, new Map([[key, match]]))
  assert.equal(verify({ statement, documents: new Map() }), 'unrelated-source')
  assert.equal(verify({ statement: { ...statement, speakerId: 'example-host' }, documents }), 'off-panel-speaker')
})
