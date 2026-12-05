import { useEffect, useState } from 'react'
import { STATIONS } from '../data'
import Scanner from './Scanner'
import {
  useDb, useMe, signIn, signOut, validId, activeLoan, stockAt, freeDocks,
  borrow, giveBack, stationById, fmtDur, fmtTime,
} from './store'
import './system.css'

const Umb = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2.5 12a9.5 9.5 0 0 1 19 0z" /><path d="M12 12v6.5a2 2 0 0 1-4 0" /><path d="M12 2.5V1.5" />
  </svg>
)

export function Shell({ children, right, wide }) {
  return (
    <div className={'sys' + (wide ? ' sys-wide' : '')}>
      <header className="s-top">
        <a href="#top" className="s-logo"><span className="s-logo-mark"><Umb /></span><span className="s-logo-text">Campus Canopy</span></a>
        {right}
      </header>
      <main className="s-main">{children}</main>
    </div>
  )
}

/** Minutes since a time, refreshed every 30 s */
function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t) }, [])
  return now
}

function SignIn() {
  const [v, setV] = useState('')
  const [err, setErr] = useState('')
  const submit = (e) => {
    e.preventDefault()
    if (!validId(v)) return setErr('Enter your 9-digit Strathclyde student ID (registration number).')
    signIn(v)
  }
  return (
    <section className="s-card">
      <p className="s-kicker">Sign in</p>
      <h1 className="s-h1">Your student ID</h1>
      <p className="s-sub">We log every umbrella against your student ID so we know who has it.</p>
      <form onSubmit={submit} noValidate>
        <label className="s-label" htmlFor="sid">Registration number</label>
        <input id="sid" className="s-input s-input-big" inputMode="numeric" autoComplete="off" placeholder="e.g. 202312345"
          value={v} onChange={(e) => { setV(e.target.value.replace(/[^\d ]/g, '')); setErr('') }}
          aria-invalid={!!err} aria-describedby={err ? 'sid-err' : undefined} maxLength={11} />
        {err && <p id="sid-err" className="s-error" role="alert">{err}</p>}
        <button className="sbtn sbtn-sun sbtn-block" type="submit">Continue</button>
      </form>
      <p className="s-fine">Demo: records are saved only in this browser.</p>
    </section>
  )
}

export default function StudentApp({ initialStation }) {
  const db = useDb()
  const me = useMe()
  const now = useNow()
  const loan = me ? activeLoan(db, me) : null
  const mode = loan ? 'return' : 'borrow'

  // view: home | pick | scan | confirm | done
  const [view, setView] = useState(initialStation ? 'confirm' : 'home')
  const [station, setStation] = useState(initialStation || null)
  const [picked, setPicked] = useState(null)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => { window.scrollTo(0, 0) }, [view])
  // Opened from a station's QR code: forget the link once it has been used
  const clearLink = () => { if (location.hash.startsWith('#/s/')) history.replaceState(null, '', '#/app') }

  const right = me ? (
    <div className="s-who">
      <span className="s-id" title="Signed in student ID">ID {me}</span>
      <button className="s-link" onClick={() => { signOut(); setView('home'); setStation(null); clearLink() }}>Sign out</button>
    </div>
  ) : null

  if (!me) return <Shell right={right}><SignIn /></Shell>

  const goHome = () => { setView('home'); setStation(null); setPicked(null); setError(''); setResult(null); clearLink() }
  const toScan = (sid) => { setPicked(sid); setError(''); setView('scan') }
  const onScanned = (sid) => { setStation(sid); setError(''); setView('confirm') }

  const confirm = () => {
    const r = mode === 'borrow' ? borrow(me, station) : giveBack(me, station)
    if (!r.ok) return setError(r.error)
    setResult({ kind: mode, loan: r.loan }); setView('done'); clearLink()
  }

  const back = <button className="s-back" onClick={goHome}>← Back</button>

  return (
    <Shell right={right}>
      {view === 'home' && (
        <section className="s-card">
          {loan ? (
            <>
              <p className="s-kicker">You have an umbrella</p>
              <div className="s-loan">
                <span className="s-umb-id">{loan.umbrella}</span>
                <dl>
                  <div><dt>From</dt><dd>{stationById(loan.from)?.name}</dd></div>
                  <div><dt>Borrowed</dt><dd>{fmtTime(loan.out)}</dd></div>
                  <div><dt>Out for</dt><dd>{fmtDur(now - loan.out)}</dd></div>
                </dl>
              </div>
              <p className="s-sub">Done with it? Return it to <strong>any</strong> station and scan its QR code.</p>
              <button className="sbtn sbtn-sun sbtn-block" onClick={() => setView('pick')}>Return umbrella</button>
            </>
          ) : (
            <>
              <p className="s-kicker">Ready when the rain is</p>
              <h1 className="s-h1">Borrow an umbrella</h1>
              <p className="s-sub">Go to a station, scan its QR code and take the umbrella we assign to you. One umbrella at a time.</p>
              <button className="sbtn sbtn-sun sbtn-block" onClick={() => toScan(null)}>Scan station QR</button>
              <button className="sbtn sbtn-line sbtn-block" onClick={() => setView('pick')}>Choose a station</button>
            </>
          )}
          <History me={me} db={db} />
        </section>
      )}

      {view === 'pick' && (
        <section className="s-card">
          {back}
          <h1 className="s-h1">{mode === 'borrow' ? 'Pick a station' : 'Where are you returning it?'}</h1>
          <p className="s-sub">{mode === 'borrow' ? 'Umbrellas available right now.' : 'Free docks right now. Any station works.'}</p>
          <ul className="s-stations">
            {STATIONS.map((s) => {
              const n = mode === 'borrow' ? stockAt(db, s.id).length : freeDocks(db, s.id)
              return (
                <li key={s.id}>
                  <button className="s-st" disabled={n === 0} onClick={() => toScan(s.id)}>
                    <span><strong>{s.name}</strong><small>{s.where}</small></span>
                    <em className={n === 0 ? 'none' : ''}>{n === 0 ? (mode === 'borrow' ? 'Empty' : 'Full') : n + (mode === 'borrow' ? ' left' : ' free')}</em>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {view === 'scan' && (
        <section className="s-card">
          {back}
          <h1 className="s-h1">Scan the station QR</h1>
          <Scanner onStation={onScanned}
            hint={picked ? `Point your camera at the QR code on the ${stationById(picked).name} station.` : 'Point your camera at the QR code on the station.'} />
        </section>
      )}

      {view === 'confirm' && station && (
        <section className="s-card">
          {back}
          <p className="s-kicker">{mode === 'borrow' ? 'Borrow from' : 'Return to'}</p>
          <h1 className="s-h1">{stationById(station).name}</h1>
          <p className="s-sub">{stationById(station).where}</p>
          {picked && picked !== station && <p className="s-note">You scanned a different station from the one you picked. We'll use the one you scanned.</p>}
          {mode === 'borrow' ? (
            <div className="s-facts">
              <div><dt>Available here</dt><dd>{stockAt(db, station).length}</dd></div>
              <div><dt>Logged to student ID</dt><dd>{me}</dd></div>
            </div>
          ) : (
            <>
              <div className="s-facts">
                <div><dt>Umbrella</dt><dd>{loan.umbrella}</dd></div>
                <div><dt>Free docks</dt><dd>{freeDocks(db, station)}</dd></div>
              </div>
              <p className="s-sub">Put the umbrella in a free dock first, then confirm.</p>
            </>
          )}
          {error && <p className="s-error" role="alert">{error}</p>}
          <button className="sbtn sbtn-sun sbtn-block" onClick={confirm}>{mode === 'borrow' ? 'Borrow umbrella' : "I've docked it, confirm return"}</button>
        </section>
      )}

      {view === 'done' && result && (
        <section className="s-card s-done">
          <div className="s-tick" aria-hidden="true">✓</div>
          {result.kind === 'borrow' ? (
            <>
              <h1 className="s-h1">Take umbrella</h1>
              <p className="s-big-id">{result.loan.umbrella}</p>
              <p className="s-sub">It's logged to student ID {result.loan.student} at {fmtTime(result.loan.out)}. Return it to any station when you're done.</p>
            </>
          ) : (
            <>
              <h1 className="s-h1">Returned, thanks!</h1>
              <p className="s-sub">{result.loan.umbrella} is back at {stationById(result.loan.to).name}. You had it for {fmtDur(result.loan.back - result.loan.out)}.</p>
            </>
          )}
          <button className="sbtn sbtn-ink sbtn-block" onClick={goHome}>Done</button>
        </section>
      )}
    </Shell>
  )
}

function History({ me, db }) {
  const mine = db.loans.filter((l) => l.student === me && l.back).slice(-5).reverse()
  if (!mine.length) return null
  return (
    <div className="s-hist">
      <h2>Your recent loans</h2>
      <ul>
        {mine.map((l) => (
          <li key={l.id}>
            <span>{l.umbrella}</span>
            <span>{stationById(l.from)?.name} → {stationById(l.to)?.name}</span>
            <span>{fmtTime(l.out)} · {fmtDur(l.back - l.out)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

