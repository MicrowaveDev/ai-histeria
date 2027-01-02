import { createHash } from 'node:crypto'

export function hash(value) {
  const json = JSON.stringify(value, (_, item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return item
    return Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]]))
  })
  return createHash('sha256').update(json).digest('hex')
}

export function checkTranslation(statement, translation) {
  if (/^en(-|$)/i.test(statement.language)) return translation ? 'unexpected-translation' : undefined
  if (!translation) return 'missing-translation'
  if (translation.statementId !== statement.id) return 'wrong-statement'
  if (translation.statementHash !== hash(statement)) return 'stale-translation'
}

export function assessmentHash({ event, statement, documents, translation }, revision) {
  const { methodologyId, promptVersion, modelVersion } = revision
  const cited = statement.references.map(ref => documents.get(ref.documentId))
  const normalized = { organizations: [], tags: [], relatedEventIds: [], ...event }
  return hash({ event: normalized, statement, cited, translation, methodologyId, promptVersion, modelVersion })
}

export function checkAssessment(record, inputs, methodologies) {
  if (record.statementId !== inputs.statement.id) return 'wrong-statement'
  const ids = new Set()
  for (const revision of record.revisions) {
    if (ids.has(revision.id)) return 'duplicate-revision'
    ids.add(revision.id)
    const method = methodologies.get(revision.methodologyId)
    if (!method) return 'unknown-methodology'
    let total = 0
    for (const [axis, maximum] of Object.entries(method.maxima)) {
      const { value } = revision.scores[axis]
      if (value > maximum) return 'score-out-of-range'
      total += value
    }
    if (total !== revision.total) return 'incorrect-total'
  }
  const active = record.revisions.find(r => r.id === record.activeRevisionId)
  if (!active) return 'unknown-revision'
  if (active.inputHash !== assessmentHash(inputs, active)) return 'stale-assessment'
}
