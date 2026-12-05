import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { STATIONS } from '../data'
import { Shell } from './StudentApp'
import { useDb, stockAt, CAPACITY, stationById, stationCode, fmtTime, fmtDur, resetDemo } from './store'
import './system.css'

const name = (id) => stationById(id)?.name ?? id

/** Staff view: who has which umbrella, and every past loan. */
export default function Admin() {
  const db = useDb()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t) }, [])
  const out = db.loans.filter((l) => !l.back).sort((a, b) => a.out - b.out)
  const past = db.loans.filter((l) => l.back).sort((a, b) => b.back - a.back)
  const total = Object.keys(db.umbrellas).length

  const nav = (
    <div className="s-tabs">
      <a href="#/admin/qr">Station QR codes</a>
      <a href="#/app">Student app</a>
    </div>
  )

  return (
    <Shell right={nav} wide>
      <h1 className="s-h1">Loans</h1>
      <p className="s-sub">{out.length} of {total} umbrellas are out. Updates live when a student borrows or returns in this browser.</p>

      <h2 className="s-h2">Out now ({out.length})</h2>
      {out.length ? (
        <div className="s-table"><table>
          <thead><tr><th>Student ID</th><th>Umbrella</th><th>From</th><th>Borrowed</th><th>Out for</th></tr></thead>
          <tbody>{out.map((l) => (
            <tr key={l.id}><td className="mono">{l.student}</td><td className="mono">{l.umbrella}</td><td>{name(l.from)}</td><td>{fmtTime(l.out)}</td><td>{fmtDur(now - l.out)}</td></tr>
          ))}</tbody>
        </table></div>
      ) : <p className="s-empty">No umbrellas are out.</p>}

      <h2 className="s-h2">Stations</h2>
      <div className="s-table"><table>
        <thead><tr><th>Station</th><th>Code</th><th>Umbrellas</th><th>Free docks</th></tr></thead>
        <tbody>{STATIONS.map((s) => {
          const n = stockAt(db, s.id).length
          return <tr key={s.id}><td>{s.name}</td><td className="mono">{stationCode(s.id)}</td><td>{n}</td><td>{CAPACITY - n}</td></tr>
        })}</tbody>
      </table></div>

      <h2 className="s-h2">History ({past.length})</h2>
      {past.length ? (
        <div className="s-table"><table>
          <thead><tr><th>Student ID</th><th>Umbrella</th><th>From</th><th>Borrowed</th><th>Returned to</th><th>Returned</th><th>Kept for</th></tr></thead>
          <tbody>{past.map((l) => (
            <tr key={l.id}><td className="mono">{l.student}</td><td className="mono">{l.umbrella}</td><td>{name(l.from)}</td><td>{fmtTime(l.out)}</td><td>{name(l.to)}</td><td>{fmtTime(l.back)}</td><td>{fmtDur(l.back - l.out)}</td></tr>
          ))}</tbody>
        </table></div>
      ) : <p className="s-empty">No returns yet.</p>}

      <button className="sbtn sbtn-line s-reset" onClick={() => { if (confirm('Delete all loans and put every umbrella back in its starting station?')) resetDemo() }}>Reset demo data</button>
    </Shell>
  )
}

/** Printable QR code for every station. Scanning one opens the app at that station. */
export function StationQRs() {
  const [svgs, setSvgs] = useState({})
  const base = location.href.split('#')[0]
  useEffect(() => {
    Promise.all(STATIONS.map((s) => QRCode.toString(`${base}#/s/${s.id}`, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0E1A2B', light: '#FFFFFF' } })))
      .then((list) => setSvgs(Object.fromEntries(STATIONS.map((s, i) => [s.id, list[i]]))))
  }, [base])

  const nav = (
    <div className="s-tabs no-print">
      <button className="s-link" onClick={() => print()}>Print</button>
      <a href="#/admin">Loans</a>
    </div>
  )
  return (
    <Shell right={nav} wide>
      <h1 className="s-h1 no-print">Station QR codes</h1>
      <p className="s-sub no-print">Print these and stick one on each station. Students scan them in the app (or with their phone camera) to borrow and return.
        {base.startsWith('file:') && ' The page is open from a file, so phone cameras can’t open these links: put the site online first, or scan them from inside the app.'}</p>
      <div className="qr-grid">
        {STATIONS.map((s) => (
          <figure className="qr-card" key={s.id}>
            <div className="qr-img" dangerouslySetInnerHTML={{ __html: svgs[s.id] || '' }} role="img" aria-label={`QR code for ${s.name}`} />
            <figcaption><strong>{s.name}</strong><span>{s.where}</span><code>{stationCode(s.id)}</code></figcaption>
          </figure>
        ))}
      </div>
    </Shell>
  )
}
