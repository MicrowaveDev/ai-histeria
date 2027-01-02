import { join } from 'node:path'
import { registries, sections } from '../repository/archive.js'
import { fail } from '../repository/json.js'
import { checkStatement } from './records.js'
import { checkPerson, checkSource, checkDocument, checkParticipants, checkTags } from './registries.js'
import { checkAssessment, checkTranslation } from './editorial.js'
import { checkPredictions } from './predictions.js'
import { checkPanel, checkRun } from './sampling.js'

function check(path, code, field) {
  if (code) fail(path, code, field)
}

function checkLayout(archive) {
  const global = new Set()
  for (const name of Object.keys(registries)) {
    for (const [stem, record] of archive[name]) {
      const file = join(archive.root, name, stem + '.json')
      if (global.has(record.id)) fail(file, 'duplicate-id', 'id')
      global.add(record.id)
      if (stem !== record.id) fail(file, 'registry-stem', 'id')
    }
  }

  const ids = new Set()
  for (const { event, path } of archive.events) {
    if (ids.has(event.id) || global.has(event.id)) fail(path, 'duplicate-event', 'id')
    ids.add(event.id)
  }
  for (const group of archive.events) {
    const { path, event, documents, statements } = group
    const file = join(path, 'event.json')
    const prefix = event.id.slice(0, 10)
    const historical = new Date(prefix)
    if (isNaN(historical.getTime()) || !historical.toISOString().startsWith(prefix)) fail(file, 'invalid-id-date', 'id')
    const [year, month] = event.date.split('-')
    const name = new Date(event.date).toLocaleString('en', { month: 'long', timeZone: 'UTC' })
    const expected = join(archive.root, 'archive', year, month + '-' + name.toLowerCase(), event.id)
    if (path !== expected) fail(file, 'event-path', 'date')
    if (!documents.size) fail(file, 'missing-document', 'documents')
    if (event.dateBasis === 'publication' && ![...documents.values()].some(d => d.publishedAt === event.date)) {
      fail(file, 'missing-publication', 'date')
    }
    for (const related of event.relatedEventIds) {
      if (!ids.has(related) || related === event.id) fail(file, 'invalid-related-event', 'relatedEventIds')
    }
    for (const [section, kind] of Object.entries(sections)) {
      const seen = new Set()
      for (const [stem, record] of group[section]) {
        const id = record.id ?? record.statementId
        if (seen.has(id)) fail(join(path, section, stem + '.json'), 'duplicate-' + kind, 'id')
        seen.add(id)
      }
      for (const [stem, record] of group[section]) {
        const local = join(path, section, stem + '.json')
        if (stem !== (record.id ?? record.statementId)) fail(local, kind + '-stem', record.id ? 'id' : 'statementId')
        if (record.statementId && !statements.has(stem)) fail(local, 'orphan-record', 'statementId')
      }
    }
  }
}

export function validateArchive(archive) {
  checkLayout(archive)
  const { root, people, organizations, sources, topics, methodology, panels, runs } = archive
  for (const [id, person] of people) check(join(root, 'people', id + '.json'), checkPerson(person, organizations), 'roles')
  for (const [id, source] of sources) {
    const code = checkSource(source, organizations)
    check(join(root, 'sources', id + '.json'), code, code === 'unknown-publisher' ? 'publisherId' : 'origins')
  }
  const warnings = []
  const statements = new Map()
  const quotes = new Map()
  for (const group of archive.events) {
    const { path, event, documents } = group
    const participantError = checkParticipants(event, archive)
    const fields = { 'unknown-participant': 'participants', 'unknown-organization': 'organizations', 'unknown-topic': 'tags' }
    check(join(path, 'event.json'), participantError, fields[participantError])
    for (const [id, doc] of documents) {
      const code = checkDocument(doc, sources)
      const field = { 'unknown-source': 'sourceId', 'disallowed-type': 'type', 'disallowed-origin': 'url' }
      check(join(path, 'documents', id + '.json'), code, field[code])
    }
    for (const [id, statement] of group.statements) {
      const file = section => join(path, section, id + '.json')
      const key = event.id + '/' + id
      statements.set(key, { statement, documents })
      const referenceError = checkStatement(statement, event, documents)
      check(file('statements'), referenceError, referenceError === 'unknown-speaker' ? 'speakerId' : 'references')
      check(file('statements'), checkTags(statement, topics), 'tags')
      const quote = statement.speakerId + '/' + statement.quote
      if (quotes.has(quote)) warnings.push({ path: file('statements'), code: 'possible-duplicate', related: quotes.get(quote) })
      else quotes.set(quote, key)

      const translation = group['translations/en'].get(id)
      check(file('translations/en'), checkTranslation(statement, translation), 'statementHash')
      const assessment = group.assessments.get(id)
      if (assessment) {
        const code = checkAssessment(assessment, { event, statement, documents, translation }, methodology)
        if (code === 'stale-assessment') warnings.push({ path: file('assessments'), code })
        else check(file('assessments'), code, 'revisions')
      }
      const code = checkPredictions(statement, group.predictions.get(id), group.resolutions.get(id))
      const outcome = ['missing-predictions', 'duplicate-outcome', 'unknown-prediction', 'untestable-verdict'].includes(code)
      check(file(outcome ? 'resolutions' : 'predictions'), code, outcome ? 'outcomes' : 'predictions')
    }
  }
  for (const [id, panel] of panels) check(join(root, 'panels', id + '.json'), checkPanel(panel, archive), 'revisions')
  for (const [id, run] of runs) check(join(root, 'runs', id + '.json'), checkRun(run, panels, statements), 'checks')
  return { valid: true, events: archive.events.length, statements: statements.size, warnings }
}
