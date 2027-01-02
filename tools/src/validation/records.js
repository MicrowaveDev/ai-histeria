import { readFileSync } from 'node:fs'
import Ajv from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const ajv = addFormats(new Ajv({ strict: true }))

const common = new URL('../../../data/schemas/common.schema.json', import.meta.url)
ajv.addSchema(JSON.parse(readFileSync(common, 'utf8')), 'common.schema.json')

// Callers select a schema by record kind, never by a submitted path.
export function validator(kind) {
  if (!ajv.getSchema(kind)) {
    const file = new URL('../../../data/schemas/' + kind + '.schema.json', import.meta.url)
    ajv.addSchema(JSON.parse(readFileSync(file, 'utf8')), kind)
  }
  return ajv.getSchema(kind)
}

export function checkStatement(statement, event, documentIds) {
  if (!event.participants.includes(statement.speakerId)) return 'unknown-speaker'
  for (const { documentId, locator } of statement.references) {
    if (!documentIds.has(documentId)) return 'missing-document'
    if (locator.type === 'timestamp' && locator.start >= locator.end) return 'invalid-interval'
  }
}
