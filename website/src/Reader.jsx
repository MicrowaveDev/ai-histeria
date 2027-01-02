import React from 'react'
import './style.css'

const day = date => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

function Dial({ clock, prior }) {
  const angle = n => n * 2.2 - 110
  return <svg className="dial" viewBox="-200 -198 400 370" aria-hidden="true">
    <circle r="187" fill="none" stroke="currentColor" strokeDasharray="1 4"/>
    {Array.from({ length: 201 }, (_, i) => {
      const n = i / 2
      const major = n % 10 === 0
      return <g key={i} transform={'rotate(' + angle(n) + ')'}>
        <path d="M0 -167 V-139" stroke={n <= clock.intensity ? 'var(--signal)' : 'currentColor'}
          strokeWidth="1.5" opacity={n <= clock.intensity ? 1 : .22}/>
        <path d={'M0 -171 V-' + (major ? 185 : n % 5 ? 174 : 179)}
          stroke="currentColor" strokeWidth={major ? 2 : 1}/>
        {major && <text y="-116" transform={'rotate(' + -angle(n) + ' 0 -121)'}>{n}</text>}
      </g>
    })}
    <path d="M0 0 V-107 M0 -133 V-165" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4"
      transform={'rotate(' + angle(prior.intensity) + ')'}/>
    <path d="M-5 24 L0 -182 L5 24Z" fill="var(--signal)" transform={'rotate(' + angle(clock.intensity) + ')'}/>
    <circle r="10" fill="currentColor"/><circle r="3" fill="var(--paper)"/>
    <text className="digital" y="102">{clock.time}</text>
    <text className="caption" y="127">INTENSITY · {clock.intensity} / 100</text>
  </svg>
}

function Trend({ rows }) {
  const points = rows.map(({ intensity }, i) => [i * 100, 100 - (intensity - 50) * 5])
  return <section className="trend">
    <h2>Rhetoric intensity <small>Daily scores · scale 50–70</small></h2>
    <div className="plot">
      <svg viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><pattern id="lines" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 6L6 0" stroke="currentColor" opacity=".22"/></pattern></defs>
        <polygon points={'0,100 ' + points.join(' ') + ' 600,100'} fill="url(#lines)"/>
        <polyline points={points.join(' ')} stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none"/>
      </svg>
      {rows.map((row,i) => <div key={row.date} style={{ left: i * 100 / 6 + '%' }}>
        <b style={{ top: points[i][1] + '%' }}>{row.intensity}</b>
        <time dateTime={row.date}>{day(row.date)}</time>
      </div>)}
    </div>
  </section>
}

export default function Reader({ model, screen, read, data, setDraft, action, save, navigate, text }) {
  const { clock, history, statement: s, event, panel } = model
  const prior = history.at(-2)
  const key = s.eventId + '/' + s.id
  const a = s.assessment
  const source = event.document
  function link(id, title, style = '', test = id) {
    const target = ['quote', 'original'].includes(id) ? id + '/' + key : id
    return <a className={style} href={'#' + target} data-testid={test} data-review-id={test}
      aria-current={screen === id ? 'page' : undefined}
      onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        navigate(target, test)
      }}>{text(title)}</a>
  }
  const quote = <>
    <blockquote lang={s.language}>“{s.quote}”</blockquote>
    {s.translation && <p lang="en">English translation · {s.translation.text}</p>}
    <strong>{s.speaker}</strong> · {s.role}
  </>
  const movement = <>{clock.deltaSeconds} seconds <em>closer to midnight.</em></>
  const date = day(clock.date) + ', ' + clock.date.slice(0,4)
  const comparison = <p className="numbers">{a.previous} → {a.total} <small>out of 100</small></p>
  const pages = {
    clock: <div className="front">
      <section className="lead">
        <small>Daily reading &nbsp; / &nbsp; {date}</small>
        <h1>{movement}</h1>
        <p>{clock.reason}</p>
        {link('quote', 'Read ' + s.speaker + '’s quote', 'cta')}
      </section>
      <section className="instrument" aria-label={"Symbolic clock " + clock.time + ", intensity " + clock.intensity + " out of 100"}>
        <Dial clock={clock} prior={prior}/>
        <div className="readout"><small>Symbolic clock</small><strong>{clock.time}</strong></div>
        <div className="legend">Yesterday {prior.time} · {prior.intensity} → {clock.intensity} points</div>
      </section>
      <Trend rows={history}/>
      <aside>
        <small>Monitoring window</small>
        <h2>{day(clock.from)} – {day(clock.date)} UTC</h2>
        <p>{clock.speakers} speakers · {clock.statements} statements<br/>{clock.missed} missed check of {clock.scheduled} · {clock.highPercent}% scored 80+</p>
        <details><summary>How the clock works</summary>
          <p>Each speaker counts equally. We average their individual mean scores across seven complete days. Each point moves the clock nine seconds. Zero reads 23:45 and 100 reads midnight. The clock stays still between daily updates.</p>
          <small>{panel} · Method v0</small>
        </details>
      </aside>
    </div>,
    quote: <>
      <small>{event.title} / {date} / Score {a.total}</small>
      <h1>{text('The statement')}</h1>{quote}
      <p>{s.context}</p>
      {link('original', 'Read original · ¶' + s.paragraph, 'cta')}
      {link('clock', 'Back to clock', 'back')}
    </>,
    original: <>
      <small>{event.title} / {event.date} / Transcript</small>
      <h1>{source.title}</h1>
      <p>{source.url}</p>
      {source.paragraphs.map((line,i) => <p key={i} className={i+1 === s.paragraph ? 'marked' : ''}>
        ¶{i+1} &nbsp; {line}</p>)}
      {link('quote', 'Back to quote', 'cta')}
    </>,
    changes: <>
      <small>{date} / Daily changes</small><h1>{movement}</h1>
      <h2>{prior.time} → {clock.time}</h2>
      <p>{clock.reason}</p>
      <hr/><small>Editorial revision / {s.speaker}</small>
      <h2>Certainty revised before publication</h2>
      {comparison}{link('compare', 'Compare revisions', 'cta')}
    </>,
    compare: <>
      <small>{event.title} / {date} / {a.revision}</small>
      <h1>{text('Assessment revision')}</h1>
      {quote}{comparison}<p>{a.reason}</p>
      <details>
        <summary data-testid="passage">Verify original · ¶{s.paragraph}</summary>
        <p>{source.title} · {source.url}</p>
        <p className="marked">{source.paragraphs[s.paragraph - 1]}</p>
      </details>
      <p>Review record · {s.pr}</p>
      {link('correction', 'Prepare a correction', 'cta')}
      {link('changes', 'Back to changes', 'back')}
    </>,
    correction: <>
      <small>{event.title} / ¶{s.paragraph} / {a.revision}</small>
      <h1>{text('Correction note')}</h1>
      {quote}
      <form onSubmit={e => { e.preventDefault(); if (data.draft.trim()) save() }}>
        <label htmlFor="grounds">What needs correcting and why?</label>
        <textarea id="grounds" data-testid="grounds" required value={data.draft} disabled={action.busy}
          onChange={e => setDraft(e.target.value)}/>
        <p>Private to this tab until reload. Nothing is sent.</p>
        {action.error && <p role="alert">{action.error}</p>}
        <button className="cta" disabled={action.busy || !data.draft.trim()} data-testid="save" data-review-id="save">
          {action.busy ? 'Saving…' : text('Save note locally')}</button>
      </form>
      {link('compare', 'Back to comparison', 'back')}
    </>,
    saved: <>
      <small>{s.speaker} / {key} / {a.revision}</small>
      <h1>{data.saved ? 'Note saved in this tab' : 'No saved note'}</h1>
      <p>{data.saved || 'Notes expire on reload.'}</p>
      {link('correction', data.saved ? 'Edit note' : 'Prepare a correction', 'cta')}
      {link('compare', 'Back to comparison', 'back')}
    </>,
    missing: <><h1>Record unavailable</h1>{link('clock','Return to clock','cta')}</>
  }
  return <div className="wrap">
    <header>
      <div className="brand"><svg width="34" height="34" viewBox="-17 -17 34 34" aria-hidden="true">
        {Array.from({length: 12}, (_,i) => <path key={i} transform={'rotate('+ i*30 +')'} stroke="var(--signal)" strokeWidth="3" d="M0 -4V-16"/>)}
      </svg>AI Hysteria</div>
      <nav>{link('clock','Clock','','nav-clock')}{link('changes','Changes','','nav-changes')}</nav>
      <small>Synthetic edition</small>
    </header>
    <div className="strap">The symbolic clock tracks the intensity of selected speakers’ AI rhetoric. It measures language, not risk.</div>
    <main tabIndex="-1" aria-label={screen} data-testid={read.ready ? 'page-' + screen : 'pending'}>
      {read.error ? <p role="alert">Reading unavailable. <button data-testid="retry" onClick={read.retry}>Retry</button></p>
        : !read.ready ? <p role="status">Loading…</p>
        : screen === 'clock' ? pages.clock : <article>{pages[screen]}</article>}
    </main>
  </div>
}
