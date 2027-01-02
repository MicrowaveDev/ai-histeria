import { lstatSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'
import { readRecord, fail } from './json.js'
import { rolesAt } from '../validation/registries.js'

export const registries = {
  people: 'person', organizations: 'organization', sources: 'source', topics: 'topic',
  methodology: 'methodology', panels: 'panel', runs: 'run'
}
export const sections = {
  documents: 'document', statements: 'statement', assessments: 'assessment',
  predictions: 'prediction', resolutions: 'resolution', 'translations/en': 'translation'
}

function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* files(path)
    else if (entry.isFile() && entry.name.endsWith('.json')) yield path
    else fail(path, 'unexpected-file')
  }
}

function maps(kinds) {
  return Object.fromEntries(Object.keys(kinds).map(name => [name, new Map()]))
}

export function readArchive(root = 'data') {
  if (!lstatSync(root).isDirectory()) fail(root, 'invalid-root')
  const result = maps(registries)
  const groups = new Map()
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const name = entry.name
    const dir = join(root, name)
    if ((name === 'README.md' && entry.isFile()) || (name === 'schemas' && entry.isDirectory())) continue
    if (!entry.isDirectory() || !(Object.hasOwn(registries, name) || name === 'archive')) {
      fail(dir, 'unexpected-entry')
    }
    for (const file of files(dir)) {
      const parts = file.slice(dir.length + 1).split(sep)
      const stem = parts.pop().slice(0, -5)
      if (name !== 'archive') {
        if (parts.length) fail(file, 'invalid-registry-path')
        result[name].set(stem, readRecord(file, registries[name]))
        continue
      }
      if (parts.length < 3) fail(file, 'invalid-event-path')
      const path = join(dir, ...parts.slice(0, 3))
      if (!groups.has(path)) groups.set(path, { path, ...maps(sections) })
      const group = groups.get(path)
      const section = parts.slice(3).join('/')
      if (!section && stem === 'event') {
        const event = readRecord(file, 'event')
        group.event = { organizations: [], tags: [], relatedEventIds: [], ...event }
      } else {
        if (!Object.hasOwn(sections, section)) fail(file, 'invalid-section')
        group[section].set(stem, readRecord(file, sections[section]))
      }
    }
  }
  for (const group of groups.values()) {
    if (!group.event) fail(join(group.path, 'event.json'), 'missing-event')
  }
  return { root, ...result, events: [...groups.values()] }
}

export function show(archive, id) {
  const matches = archive.events.filter(group => group.event.id === id)
  if (!matches.length) fail(archive.root, 'event-not-found', id)
  if (matches.length > 1) fail(archive.root, 'duplicate-event', id)
  const group = matches[0]
  const { event } = group
  const participants = event.participants.map(key => {
    const person = archive.people.get(key)
    if (!person) fail(group.path, 'unknown-participant', key)
    return { ...person, roles: rolesAt(person, event.date) }
  })
  const linked = Object.fromEntries(Object.keys(sections).map(name => [name, [...group[name].values()]]))
  // Project inherited topics without changing the original hash inputs.
  linked.statements = linked.statements.map(statement => ({
    ...statement, tags: [...new Set([...event.tags, ...(statement.tags ?? [])])]
  }))
  return { event, participants, ...linked }
}
