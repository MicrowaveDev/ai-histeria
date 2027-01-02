import React, { useEffect, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createMockReact } from '@microwavedev/app-master/react'
import files from '../tests/fixtures/f1/snapshot.json'
import review from './review.json'
import Feed from './src/Feed.jsx'
import Reader from './src/Reader.jsx'

const { NetworkProvider, usePreview, useNetwork, useRead, useSave, useAction } = createMockReact(React)
const params = new URLSearchParams(location.search)
const variant = ['B', 'C', 'D', 'E', 'F', 'G', 'H'].includes(params.get('v')) ? params.get('v') : 'A'
const studio = params.has('studio') && parent !== window && location.origin === parent.location.origin
  && typeof parent.register === 'function' ? parent : null
const clock = files['clock.json']
const key = clock.eventId + '/' + clock.statementId
const model = {
  clock, history: files['history.json'], event: files['events/' + clock.eventId + '.json'],
  statement: files['statements/' + key + '.json'], panel: files['manifest.json'].panel
}
const isFeed = ['E', 'F', 'G', 'H'].includes(variant)
// Only the H scenario links shift the synthetic series. Leave the snapshot untouched.
function analogDemo() {
  const raw = params.get('level')
  const intensity = /^(100|[1-9]?\d)$/.test(raw) ? Number(raw) : clock.intensity
  if (intensity === clock.intensity) return {
    intensity, time: clock.time, deltaSeconds: clock.deltaSeconds, history: model.history
  }
  const history = model.history.map(row => {
    const value = Math.max(0, Math.min(100, row.intensity + intensity - clock.intensity))
    const time = new Date((86400 - (100 - value)*9)*1000).toISOString().slice(11,19)
    return { date: row.date, intensity: value, time }
  })
  return { intensity, history, time: history.at(-1).time, deltaSeconds: (intensity - history.at(-2).intensity)*9 }
}

const demo = variant === 'H' ? analogDemo() : variant === 'G' ? {
  time: clock.time, deltaSeconds: clock.deltaSeconds, history: model.history
} : null
const screens = isFeed ? {
  feed: 'Feed', sources: 'Sources',
  ...Object.fromEntries(review.pairs.map(row => ['pair/' + row.id, row.title]))
} : {
  clock: 'Clock', ['quote/' + key]: 'Quotation', ['original/' + key]: 'Original',
  changes: 'Changes', compare: 'Comparison', correction: 'Correction', saved: 'Note'
}
const ids = [...Object.keys(screens), 'missing']
const route = (value = location.hash.slice(1) || ids[0]) => ids.includes(value) ? value : 'missing'
const initialId = route(studio?.register([['Reader', screens]]) || undefined)
const seed = () => isFeed ? { topic: 'All' } : { draft: '', saved: '' }
history.scrollRestoration = 'manual'

function Page({ view, navigate, text }) {
  const { id, data, setData } = view
  const read = useRead(id)
  const wrap = useSave(id, data.draft)
  const action = useAction('Could not save your note. Try again.')
  const save = wrap(() => {
    setData({ ...data, saved: data.draft.trim() })
    navigate('saved')
  })
  useLayoutEffect(() => {
    if (!read.ready && !read.error) return
    const { focus, y } = (isFeed && id === 'feed' ? data.returnTo : history.state) || {}
    const target = [...document.links].find(a => a.dataset.testid === focus)
    ;(target || document.querySelector('main'))?.focus({ preventScroll: true })
    scrollTo(0, y || 0)
  }, [read.ready, read.error, id])
  if (isFeed) return <Feed {...{ variant, demo, review, read, id, text, navigate }} topic={data.topic}
    selected={data.selected} choose={selected => setData({ topic: data.topic, selected })}
    filter={topic => setData({ topic })}/>
  return <Reader selectDay={day => setData({ ...data, day })} {...{ variant, model, read, text, data, action, navigate }} screen={id.split('/')[0]}
    setDraft={draft => setData({ ...data, draft })} save={() => action.run(save)} />
}

function Preview() {
  const view = usePreview({ ids, initialId, seed })
  const network = useNetwork({ initialMode: params.get('network') || 'instant',
    onModeChange: mode => studio?.networkChanged(mode) })
  const [copy, update] = useState({ changes: {}, editing: false })
  function navigate(next, focus) {
    if (next === view.id) { scrollTo(0, 0); return }
    if (isFeed && view.id === 'feed' && next !== 'feed')
      view.setData(prev => ({ ...prev, returnTo: { focus, y: scrollY } }))
    if (!studio) {
      history.replaceState({ focus, y: scrollY }, '')
      history.pushState(null, '', '#' + next)
    }
    view.select(route(next))
  }
  useEffect(() => {
    function back() { view.select(route()) }
    addEventListener('popstate', back)
    return () => removeEventListener('popstate', back)
  }, [view.select])
  useLayoutEffect(() => {
    if (!studio) return
    window.jump = id => view.reset(id)
    window.selectNetwork = network.select
    window.setCopy = (changes, editing) => update({ changes, editing })
    studio.networkChanged(network.mode)
    studio.scene(view.id)
  }, [view.id, view.revision])
  function pick(e) {
    if (!copy.editing) return
    e.preventDefault()
    e.stopPropagation()
    const label = e.target.closest('[data-copy]')?.dataset.copy
    if (label) studio.pick(label)
  }
  function text(label) {
    return <span data-copy={label}>{copy.changes[label] ?? label}</span>
  }
  return <div className={variant} onClickCapture={pick}
    onKeyDownCapture={e => {
      if (e.key === 'Escape') studio?.exitEdit()
      if (copy.editing && e.key !== 'Tab') e.preventDefault()
    }}>
    <NetworkProvider request={network.request}>
      <Page key={view.id + view.revision} {...{ view, navigate, text }} />
    </NetworkProvider>
  </div>
}
createRoot(document.getElementById('root')).render(<Preview />)
