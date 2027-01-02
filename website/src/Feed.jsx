import React from 'react'
import { Alarm } from './Reader.jsx'
import './feed.css'

const date = value => new Date(value).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
})

function External({ url, children, test }) {
  return <a href={url} target="_blank" rel="noopener noreferrer" data-testid={test}>{children} <span aria-hidden="true">↗</span></a>
}

function Evidence({ pair, full }) {
  return <div className="evidence">
    {['claim', 'check'].map(side => {
      const item = pair[side]
      return <section key={side}>
        <h3>{side === 'claim' ? 'Original claim' : 'Independent check'}</h3>
        <p>{item.summary}</p>
        <div className="credit">
          <External test={side + '-' + pair.id} url={item.url}>{item.by}</External>
          <time dateTime={item.date}>{date(item.date)}</time>
        </div>
        {full && <div className="locator">{item.location}</div>}
      </section>
    })}
  </div>
}

function Headline({ pair }) {
  return <>
    <div className="byline"><b data-topic={pair.topic}>{pair.topic}</b>{pair.method}</div>
    <h2>{pair.title}</h2>
  </>
}

function Story({ pair, full, link }) {
  return <article className="sheet">
    <Headline pair={pair}/>
    <Evidence {...{ pair, full }}/>
    {full ? <div className="limits">
      <h3>What the comparison can tell us</h3>
      <p>{pair.limit}</p>
      {pair.companion && <External url={pair.companion}>Companion video by the same reviewer</External>}
    </div> : <>
      <p className="scope">{pair.scope}</p>
      {link('pair/' + pair.id, 'Read the comparison', 'open')}
    </>}
  </article>
}

function Catalog({ sources }) {
  return <>
    <h1>Source directory</h1>
    <p>Places to look for new work. Always check the authors and funding of each study.</p>
    {[...new Set(sources.map(s => s.role))].map(role => <section key={role} className="sheet catalog">
      <h2>{role}</h2>
      {sources.filter(s => s.role === role).map(s => <div key={s.url}>
        <External url={s.url}>{s.name}</External><span>{s.focus}</span>
      </div>)}
    </section>)}
  </>
}

function DemoClock({ time, deltaSeconds, history, intensity }) {
  const analog = intensity === undefined ? null : { time, intensity }
  const previous = history.at(-2)
  const period = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
    .formatRange(new Date(history[0].date), new Date(history.at(-1).date))
  const day = value => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  const values = history.map(row => row.intensity)
  const low = Math.min(...values)
  const range = Math.max(...values) - low || 1
  const points = values.map((value, i) => [10 + 35 * i, 50 - 40 * (value - low) / range])
  return <section className="demo-clock" aria-label="Demo clock" data-testid="demo-clock">
    <Alarm analog={analog || undefined}/>
    {!analog && <div className="sample">
      <small>Demo clock</small>
      <strong>{time}</strong>
    </div>}
    <div className="movement">
      {analog && <small>Demo clock · {day(previous.date)}–{history.at(-1).date.slice(-2)}, {previous.date.slice(0,4)}</small>}
      {deltaSeconds ? <b>{deltaSeconds} seconds closer to midnight</b> : <b>No change in 24 hours</b>}
      {!analog && <span>{day(previous.date)} at {previous.time} · Synthetic data only</span>}
      <span>Midnight marks peak rhetoric, not risk.</span>
    </div>
    <figure>
      <svg viewBox="0 0 230 62" role="img"
        aria-label={'Daily demo readings. ' + history.map(row => date(row.date) + ' ' + row.time).join(', ')}>
        <polygon points={'10,58 ' + points.join(' ') + ' 220,58'} fill="#b9e2ff"/>
        <polyline points={points.join(' ')} stroke="currentColor" strokeWidth="3" fill="none"/>
        {points.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy}
          r={i === points.length-1 ? 7 : 4} fill={i === points.length-1 ? '#ff8657' : 'white'}
          stroke="currentColor" strokeWidth="2.5"/>)}
      </svg>
      <figcaption>{period}</figcaption>
    </figure>
  </section>
}

export default function Feed({ variant, demo, review, read, id, text, navigate, topic, filter, selected, choose }) {
  const { pairs, sources } = review
  const rows = pairs.filter(row => topic === 'All' || row.topic === topic)
  const pair = pairs.find(row => id === 'pair/' + row.id)
  const feed = id === 'feed'
  function link(target, label, style) {
    const key = style + '-' + target
    return <a href={'#' + target} className={style} data-testid={key} data-review-id={key}
      aria-current={id === target ? 'page' : undefined} onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        navigate(target, key)
      }}>{typeof label === 'string' ? text(label) : label}</a>
  }
  const back = link('feed', '← Back to feed', 'return')
  const compact = variant !== 'E'
  const active = rows.find(row => row.id === selected) || rows[0]
  const [wide, setWide] = React.useState(() => matchMedia('(min-width:851px)').matches)
  React.useEffect(() => {
    const media = matchMedia('(min-width:851px)')
    const update = () => setWide(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  function entry(row, i) {
    const label = <>
      <span className="serial">{String(i+1).padStart(2,'0')}</span>
      <span><b data-topic={row.topic}>{row.topic}</b> <time>{date(row.check.date)}</time>
        <strong>{row.title}</strong>
        <span className="trail">{row.claim.by} → {demo ? row.check.by.replaceAll('-', '‑') : row.check.by}</span>
        {!wide && <span className="qualifier">{row.scope}</span>}
      </span>
    </>
    return wide ? <button className="item" aria-pressed={row.id === active.id}
      data-testid={'select-' + row.id} data-review-id={'select-' + row.id}
      onClick={() => choose(row.id)}>{label}</button> : link('pair/' + row.id, label, 'item')
  }
  return <div className="desk">
    <header>
      <div className="brand">{(!demo || !feed) && <Alarm/>}AI Hysteria</div>
      <nav>{link('feed', 'Feed', 'tab')}{link('sources', 'Sources', 'tab')}</nav>
    </header>
    <main tabIndex="-1" data-testid={read.ready ? 'page-' + id : 'pending'}>
      {read.error ? <p role="alert">Could not load this page. <button data-testid="retry" onClick={read.retry}>Retry</button></p>
        : !read.ready ? <p role="status">Loading…</p>
        : feed ? <>
          {demo && <DemoClock {...demo}/>}
          <div className="intro">
            <h1>{text('Claims & checks')}</h1>
            <span>Public sources · Unscored paraphrases</span>
          </div>
          <div className="topics" role="group" aria-label="Filter by topic">
            {['All', ...new Set(pairs.map(p => p.topic))].map(t =>
              <button key={t} aria-pressed={t === topic} data-testid={'filter-' + t}
                data-review-id={'filter-' + t} onClick={() => filter(t)}>{text(t)}</button>)}
            <small aria-live="polite">{rows.length} pairs · Latest check first</small>
          </div>
          {compact ? <div className="columns">
            <section className="index">
              {rows.map((row, i) => <div key={row.id}>
                {entry(row, i)}
              </div>)}
            </section>
            {wide && <section className="feature" aria-live="polite"><Story pair={active} link={link}/></section>}
          </div> : rows.map(row => <Story key={row.id} pair={row} link={link}/>)}
        </> : <>
          {back}
          {pair ? <>
            <h1 className="context">Source comparison · Unscored paraphrases</h1>
            <Story pair={pair} link={link} full/>
            {link('feed', '← Return to feed', 'bottom')}
          </> : id === 'sources' ? <Catalog sources={sources}/> : <h1>Pair unavailable</h1>}
        </>}
    </main>
  </div>
}
