export function checkPredictions(statement, record, resolution) {
  if (!record) return resolution ? 'missing-predictions' : undefined
  if (record.statementId !== statement.id || (resolution && resolution.statementId !== statement.id)) {
    return 'wrong-statement'
  }
  const claims = new Map()
  for (const claim of record.predictions) {
    if (claims.has(claim.id)) return 'duplicate-prediction'
    if (!statement.references.some(ref => ref.documentId === claim.documentId)) return 'uncited-document'
    claims.set(claim.id, claim)
  }
  const resolved = new Set()
  for (const outcome of resolution?.outcomes ?? []) {
    const claim = claims.get(outcome.predictionId)
    if (!claim) return 'unknown-prediction'
    if (resolved.has(claim.id)) return 'duplicate-outcome'
    resolved.add(claim.id)
    if (!claim.criterion && outcome.verdict !== 'inconclusive') return 'untestable-verdict'
  }
}
