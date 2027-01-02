import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { validateGraph, validateRoadmap } from '@microwavedev/app-master/planning'

const roadmap = validateRoadmap()
const byId = new Map(roadmap.items.map(item => [item.id, item]))

test('each item has an acceptance row and only J1 is outside the pilot', () => {
  const text = readFileSync(new URL('../docs/mvp.md', import.meta.url), 'utf8')
  const rows = [...text.matchAll(/^\| ([A-Z]\d+) \| ([^|]+) \|/gm)].map(([, id, title]) => [id, title])
  assert.deepEqual(rows, roadmap.items.map(({ id, title }) => [id, title]))
  const required = new Set()
  function visit(id) {
    if (required.has(id)) return
    required.add(id)
    byId.get(id).dependsOn.forEach(visit)
  }
  visit('I1')
  assert.deepEqual(byId.get('H1').dependsOn, ['F3'])
  assert.deepEqual(byId.get('H2').dependsOn, ['H1', 'G3'])
  assert.deepEqual(byId.get('I1').dependsOn, ['C2', 'H2'])
  assert.deepEqual(byId.get('J1').dependsOn, ['I1'])
  assert.deepEqual(required, new Set([...byId.keys()].filter(id => id !== 'J1')))
  assert.deepEqual(roadmap.items.filter(i => !i.dependsOn.length).map(i => i.id), ['A1'])
})

test('the pilot cannot be a prerequisite for its own data contracts', () => {
  const invalid = structuredClone(roadmap)
  invalid.items.find(i => i.id === 'A1').dependsOn.push('I1')
  assert.throws(() => validateGraph(invalid), /cycle/i)
})

test('every plan is linked once and every product module is known', () => {
  const files = readdirSync(new URL('./plans/', import.meta.url)).filter(s => s.endsWith('.json'))
  assert.deepEqual(roadmap.items.flatMap(i => i.plan ? [i.plan] : []).sort(), files.map(f => 'plans/' + f).sort())
  for (const item of roadmap.items) assert.ok(['data', 'tools', 'website'].includes(item.module))
})
