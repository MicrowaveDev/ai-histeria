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

function Bot({ color, happy }) {
  return <svg viewBox="0 0 124 105" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" fill={color}>
      <path d="M62 27V12"/><circle cx="62" cy="10" r="7" fill="#ff7664"/>
      <rect x="4" y="46" width="116" height="31" rx="7"/>
      <rect x="15" y="24" width="94" height="75" rx="25"/>
      <rect x="30" y="40" width="64" height="45" rx="15" fill="#20354b" stroke="none"/>
      <path d={happy ? 'M42 59q5 -10 10 0M72 59q5 -10 10 0M56 70q6 6 12 0' :
        'M42 57h10 M72 57h10 M56 72h12'} stroke="#d4f7ff" fill="none"/>
    </g>
  </svg>
}

const cuts = [
  [-88,7,9], [-46,9,-14], [-22,3,12], [-4,3,-9], [21,9,16], [47,5,-12], [73,6,8],
  [-65,5,-12], [37,4,10], [-31,5,11], [60,6,-13], [88,4,9]
]

function Interference({ core, stage, intensity }) {
  const scale = 0.75 + (intensity - 50) / 55
  const bands = cuts.slice(0, [0,0,7,9,12][stage])
  const ink = ['#00e7f2', '#ff2277', '#fff8ba']
  const offset = (x, i) => ({
    '--shift': x * scale + 'px', '--reverse': -x * scale * 1.25 + 'px',
    animationDelay: -i * .17 + 's'
  })
  return <>
    {bands.map(([y, height, x], i) => <React.Fragment key={y}>
      <clipPath id={core + i}><rect x="-101" y={y} width="202" height={height}/></clipPath>
      <g className="cut" clipPath={'url(#' + core + i + ')'} style={offset(x,i)}>
        <use href={'#' + core}/>
      </g>
    </React.Fragment>)}
    {Array.from({ length: 3 * bands.length + 3 }, (_, i) =>
      <rect key={i} className="static-line" fill={ink[i%3]}
        x={(i%3 ? 1 : -1) * (i%2 ? 50 : 78) - 15}
        y={bands[i%bands.length][0] + Math.floor(i/bands.length)*4}
        width={10 + i*19%35} height={i%4 ? 2 : 4} style={offset(i%2 ? -13 : 12, i%9)}/>)}
  </>
}

function Hands({ time }) {
  const [hours, minutes, seconds] = time.split(':').map(Number)
  const minute = minutes + seconds / 60
  const hour = hours % 12 + minute / 60
  return <g className="hands" strokeLinecap="round" stroke="currentColor">
    <path data-testid="minute" d="M0 7V-47" strokeWidth="6" transform={'rotate(' + minute*6 + ' 0 7)'}/>
    <path data-testid="hour" d="M0 7V-27" strokeWidth="9" transform={'rotate(' + hour*30 + ' 0 7)'}/>
    <circle cy="7" r="6" fill="#ff7145" strokeWidth="3"/>
  </g>
}

export function Alarm({ analog }) {
  const core = React.useId()
  const stage = analog && [25,50,75,90,100].findIndex(limit => analog.intensity <= limit)
  return <svg className="alarm" viewBox="-126 -119 252 239" data-stage={stage}
    aria-hidden={analog ? undefined : true} role={analog && 'img'}
    aria-label={analog && 'Synthetic clock reading ' + analog.time}>
    <g id={core} className="housing" fill="#ff7145" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-65 -74l20 30m110 -30L45 -44M0 -87v30M-13 -87h26"/>
      <path d="M-45 63l-18 37 39 -27M45 63l18 37 -39 -27" fill="#332616"/>
      <path d="M-96 -56a36 36 0 0 1 61 -37ZM96 -56a36 36 0 0 0 -61 -37Z"/>
      <circle cy="7" r="82" fill="#ffce39"/>
      <circle className="face" cy="7" r="67" fill="#fffdf3"/>
      {Array.from({ length: 12 }, (_, i) =>
        <path className="tick" key={i} d="M0 -51v6" transform={'rotate(' + i*30 + ' 0 7)'}/>)}
      {!analog && <path d="M-23 -29L0 7L-1.6 -25" strokeWidth="9" fill="none"/>}
      <circle cy="7" r="7"/>
      <path d="M-24 26q24 30 48 0Z" fill="#ff997e"/>
      <path d="M-115 -48l14 9m-19 10 13 3M115 -48l-14 9m19 10 -13 3" fill="none"/>
    </g>
    {stage >= 2 && <Interference core={core} stage={stage} intensity={analog.intensity}/>}
    {analog && <Hands time={analog.time}/>}
  </svg>
}

function Week({ rows, selected, select }) {
  const reading = rows[selected]
  return <section className="week">
    <h2>Clock history</h2>
    <div className="days">
      {rows.map((row,i) => <button key={row.date} aria-pressed={i === selected}
        data-testid={'day-' + i} data-review-id={'day-' + i} onClick={() => select(i)}>
        <span>{day(row.date).replace(' ', '\n')}</span><b>{row.intensity}</b>
      </button>)}
    </div>
    <output>{day(reading.date)} · {reading.time} · Intensity {reading.intensity}/100</output>
  </section>
}

function Illustrated({ model, variant, link, movement, date, data, selectDay }) {
  const { clock, statement: s, history } = model
  const prior = history.at(-2)
  const open = link('quote', 'Read ' + s.speaker + '’s quote', 'cta')
  const historyView = <Week rows={history} selected={data.day ?? history.length - 1} select={selectDay}/>
  if (variant === 'D') return <>
    <section className="poster">
      <div>
        <small>Symbolic clock · {date}</small>
        <strong>{clock.time}</strong>
        <h1>{movement}</h1>
        <p>Driven by {s.speaker}’s forecast on desk jobs.</p>
        {open}
      </div>
      <Alarm/>
    </section>
    <div className="stickers">
      <div><small>Intensity</small><b>{clock.intensity}/100</b></div>
      <div><small>Yesterday</small><b>{prior.time}</b></div>
      <div><small>Speakers</small><b>{clock.speakers}</b></div>
    </div>
    {historyView}
    <section className="story"><h2>What moved the clock?</h2><p>{clock.reason}</p>
      {link('changes','See changes','back','story-changes')}
    </section>
  </>
  return <>
    <section className="headline">
      <small>Daily reading · {date}</small>
      <h1>{movement}</h1>
    </section>
    <div className="boards">
      <section>
        <h2>Quote scores</h2>
        <p>Mira Vale’s weekly average rose from 50 to 70.</p>
        <div className="relay">
          <div><Bot color="#71c7ca"/><b>44</b>Old quote</div>
          <span aria-hidden="true">→</span>
          <div><Bot color="#ffce55" happy/><b>{s.assessment.total}</b>New quote</div>
        </div>
        {open}
      </section>
      <section>
        <h2>Panel score</h2>
        <p>Across five speakers, intensity rose by {clock.intensity - prior.intensity} points.</p>
        <div className="meter">
          <small>Symbolic clock</small>
          <strong>{clock.time}</strong>
          <div aria-hidden="true">{Array.from({length: 25}, (_,i) =>
            <i key={i} className={i*4 < clock.intensity ? 'filled' : ''}/>)}</div>
          <b>{prior.intensity} → {clock.intensity} out of 100</b>
        </div>
        {link('changes', 'Compare changes', 'cta', 'story-changes')}
      </section>
    </div>
    <section className="story"><h2>Why it moved</h2><p>{clock.reason}</p></section>
    {historyView}
  </>
}

export default function Reader({ variant, selectDay, model, screen, read, data, setDraft, action, save, navigate, text }) {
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
  const illustrated = variant === 'C' || variant === 'D'
  const pages = {
    clock: <div className="front">
      {illustrated ? <Illustrated {...{ model, variant, link, movement, date, data, selectDay }}/> : <>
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
      </>}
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
      <div className="brand">{variant === 'C' ? <Bot color="#8ab6ff" happy/> : <svg width="34" height="34" viewBox="-17 -17 34 34" aria-hidden="true">
        {Array.from({length: 12}, (_,i) => <path key={i} transform={'rotate('+ i*30 +')'} stroke="var(--signal)" strokeWidth="3" d="M0 -4V-16"/>)}
      </svg>}AI Hysteria</div>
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
