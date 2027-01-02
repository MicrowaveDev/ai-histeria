import { readFileSync } from 'node:fs'
import { visit } from 'jsonc-parser'
import { validator } from '../validation/records.js'

export function fail(path, code, field = '') {
  throw Object.assign(new Error(code), { path, code, field })
}

export function readRecord(path, kind) {
  const bytes = readFileSync(path)
  let text, data
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    fail(path, 'invalid-utf8')
  }
  try {
    data = JSON.parse(text)
  } catch {
    fail(path, 'invalid-json')
  }

  // JSON.parse enforces syntax but discards earlier properties of the same name.
  const scopes = []
  visit(text, {
    onObjectBegin() { scopes.push(new Set()) },
    onObjectEnd() { scopes.pop() },
    onObjectProperty(key, offset, length, line, column, parents) {
      const keys = scopes.at(-1)
      if (keys.has(key)) fail(path, 'duplicate-key', [...parents(), key].join('.'))
      keys.add(key)
    }
  })
  const valid = validator(kind)
  if (!valid(data)) {
    const error = valid.errors[0]
    const property = error.params.missingProperty ?? error.params.additionalProperty
    fail(path, 'schema-' + error.keyword, error.instancePath + (property ? '/' + property : ''))
  }
  return data
}
