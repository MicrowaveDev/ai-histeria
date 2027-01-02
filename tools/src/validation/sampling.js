export function checkPanel(panel, { people, sources }) {
  const ids = new Set()
  for (const revision of panel.revisions) {
    if (ids.has(revision.id)) return 'duplicate-panel-revision'
    ids.add(revision.id)
    if (revision.start > revision.end) return 'invalid-panel-period'
    if (revision.people.some(id => !people.has(id))) return 'unknown-panel-member'
    if (revision.sources.some(id => !sources.has(id))) return 'unknown-panel-source'
  }
}

export function checkRun(run, panels, statements) {
  const panel = panels.get(run.panelId)
  if (!panel) return 'unknown-panel'
  const revision = panel.revisions.find(r => r.id === run.revisionId)
  if (!revision) return 'unknown-panel-revision'
  if (run.date < revision.start || run.date > revision.end) return 'outside-panel-period'
  const remaining = new Set(revision.sources)
  for (const check of run.checks) {
    if (!remaining.delete(check.sourceId)) return 'unexpected-source-check'
    for (const key of check.statementKeys ?? []) {
      const match = statements.get(key)
      if (!match) return 'unknown-statement'
      if (!revision.people.includes(match.statement.speakerId)) return 'off-panel-speaker'
      if (!match.statement.references.some(ref => match.documents.get(ref.documentId)?.sourceId === check.sourceId)) {
        return 'unrelated-source'
      }
    }
  }
  if (remaining.size) return 'missing-source-check'
}

export function verifiedKeys(runs) {
  const keys = new Set()
  for (const run of runs) {
    for (const check of run.checks) {
      for (const key of check.statementKeys ?? []) keys.add(key)
    }
  }
  return keys
}
