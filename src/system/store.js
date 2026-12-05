// Borrowing records for Campus Canopy.
// Demo version: everything is kept in this browser's localStorage, so records
// are not shared between devices. Swap this file for API calls to make it real.
import { useSyncExternalStore } from 'react'
import { STATIONS } from '../data'

const KEY = 'campus-canopy-db-v1'
const ME = 'campus-canopy-student'
export const CAPACITY = 10 // docks per station
const START_STOCK = 6 // umbrellas per station in a fresh demo

export const stationById = (id) => STATIONS.find((s) => s.id === id)
export const stationCode = (id) => 'CC-' + id.toUpperCase()

/** Strathclyde registration numbers are 9 digits. */
export const cleanId = (v) => String(v).replace(/\s+/g, '')
export const validId = (v) => /^\d{9}$/.test(cleanId(v))

function fresh() {
  const umbrellas = {}
  let n = 1
  for (const s of STATIONS) {
    for (let k = 0; k < START_STOCK; k++) {
      const id = 'CC-' + String(n++).padStart(3, '0')
      umbrellas[id] = { id, station: s.id }
    }
  }
  return { v: 1, umbrellas, loans: [] }
}

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY))
    if (d && d.v === 1 && d.umbrellas && Array.isArray(d.loans)) return d
  } catch { /* corrupted or blocked storage: start again */ }
  return fresh()
}

let db = load()
const subs = new Set()
const emit = () => subs.forEach((f) => f())
function save(next) {
  db = next
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* private mode: keep in memory */ }
  emit()
}
// Another tab (e.g. the staff list) changed the records
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) { db = load(); emit() }
    if (e.key === ME) emit()
  })
}
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }

export const useDb = () => useSyncExternalStore(subscribe, () => db)

/* ---------- Queries ---------- */
export const stockAt = (d, sid) => Object.values(d.umbrellas).filter((u) => u.station === sid)
export const freeDocks = (d, sid) => CAPACITY - stockAt(d, sid).length
export const activeLoan = (d, student) => d.loans.find((l) => l.student === student && !l.back)

/* ---------- Actions: each returns { ok, loan } or { ok:false, error } ---------- */
export function borrow(student, sid) {
  student = cleanId(student)
  if (!validId(student)) return { ok: false, error: 'That student ID is not valid.' }
  if (!stationById(sid)) return { ok: false, error: 'Unknown station.' }
  if (activeLoan(db, student)) return { ok: false, error: 'You already have an umbrella. Return it before borrowing another.' }
  const stock = stockAt(db, sid).sort((a, b) => a.id.localeCompare(b.id))
  if (!stock.length) return { ok: false, error: 'This station is empty right now. Try a nearby station.' }
  const u = stock[0]
  const loan = { id: crypto.randomUUID?.() ?? String(Date.now()), student, umbrella: u.id, from: sid, out: Date.now(), to: null, back: null }
  save({ ...db, umbrellas: { ...db.umbrellas, [u.id]: { ...u, station: null } }, loans: [...db.loans, loan] })
  return { ok: true, loan }
}

export function giveBack(student, sid) {
  student = cleanId(student)
  const loan = activeLoan(db, student)
  if (!loan) return { ok: false, error: "You don't have an umbrella out." }
  if (!stationById(sid)) return { ok: false, error: 'Unknown station.' }
  if (freeDocks(db, sid) <= 0) return { ok: false, error: 'This station is full. Please return it to a nearby station.' }
  const done = { ...loan, to: sid, back: Date.now() }
  const u = db.umbrellas[loan.umbrella]
  save({
    ...db,
    umbrellas: { ...db.umbrellas, [u.id]: { ...u, station: sid } },
    loans: db.loans.map((l) => (l.id === loan.id ? done : l)),
  })
  return { ok: true, loan: done }
}

export function resetDemo() { save(fresh()) }

/* ---------- The signed-in student on this device ---------- */
export const getMe = () => { try { return localStorage.getItem(ME) } catch { return null } }
export const useMe = () => useSyncExternalStore(subscribe, getMe)
export function signIn(id) { try { localStorage.setItem(ME, cleanId(id)) } catch { /* ignore */ } emit() }
export function signOut() { try { localStorage.removeItem(ME) } catch { /* ignore */ } emit() }

/** Reads a station id from a scanned QR (a "#/s/tic" link) or a typed code ("CC-TIC"). */
export function parseStation(text) {
  const t = String(text).trim()
  const m = t.match(/#\/s\/([a-z]+)/i) || t.match(/^CC-([a-z]+)$/i) || t.match(/^([a-z]+)$/i)
  const id = m?.[1]?.toLowerCase()
  return stationById(id) ? id : null
}

/* ---------- Formatting ---------- */
export const fmtTime = (t) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(t)
export function fmtDur(ms) {
  const m = Math.max(0, Math.round(ms / 60000))
  if (m < 60) return m + ' min'
  const h = Math.floor(m / 60)
  if (h < 24) return h + ' h ' + (m % 60) + ' min'
  return Math.floor(h / 24) + ' d ' + (h % 24) + ' h'
}
