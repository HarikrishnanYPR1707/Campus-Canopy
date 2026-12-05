import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'
import { parseStation } from './store'

/** Camera QR scanner with a typed-code fallback. Calls onStation(id) once. */
export default function Scanner({ onStation, hint }) {
  const video = useRef()
  const done = useRef(false)
  const cb = useRef(onStation)
  useEffect(() => { cb.current = onStation })
  const [cam, setCam] = useState('starting') // starting | on | off
  const [msg, setMsg] = useState('')
  const [code, setCode] = useState('')

  useEffect(() => {
    let stream, raf, stopped = false
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    let last = 0
    const tick = (t) => {
      raf = requestAnimationFrame(tick)
      const v = video.current
      if (!v || v.readyState < 2 || t - last < 120) return // ~8 checks a second is plenty
      last = t
      const w = 480, h = Math.round((v.videoHeight / v.videoWidth) * w) || 360
      canvas.width = w; canvas.height = h
      ctx.drawImage(v, 0, 0, w, h)
      const qr = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' })
      if (!qr || done.current) return
      const id = parseStation(qr.data)
      if (id) { done.current = true; navigator.vibrate?.(60); cb.current(id) }
      else setMsg("That QR code isn't a Campus Canopy station.")
    }
    ;(async () => {
      if (!navigator.mediaDevices?.getUserMedia) { setCam('off'); return }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        if (stopped) { stream.getTracks().forEach((t) => t.stop()); return }
        video.current.srcObject = stream
        await video.current.play().catch(() => {})
        setCam('on')
        raf = requestAnimationFrame(tick)
      } catch { setCam('off') }
    })()
    return () => { stopped = true; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()) }
  }, [])

  const submit = (e) => {
    e.preventDefault()
    const id = parseStation(code)
    if (id && !done.current) { done.current = true; onStation(id) }
    else setMsg('Code not recognised. It looks like CC-TIC, printed under the QR code.')
  }

  return (
    <div className="scan">
      <div className={'scan-view ' + cam}>
        <video ref={video} playsInline muted aria-label="Camera view for scanning the station QR code" />
        {cam === 'on' && <div className="scan-frame" aria-hidden="true"><i /><i /><i /><i /></div>}
        {cam === 'starting' && <p className="scan-note">Starting camera…</p>}
        {cam === 'off' && <p className="scan-note">Camera not available. Allow camera access, or type the station code below.</p>}
      </div>
      <p className="scan-hint">{hint}</p>
      <form className="scan-code" onSubmit={submit}>
        <label htmlFor="stcode">Or type the code under the QR</label>
        <div className="row">
          <input id="stcode" value={code} onChange={(e) => { setCode(e.target.value); setMsg('') }} placeholder="CC-TIC" autoCapitalize="characters" autoComplete="off" spellCheck={false} />
          <button className="sbtn sbtn-ink" type="submit">Go</button>
        </div>
      </form>
      {msg && <p className="s-error" role="alert">{msg}</p>}
    </div>
  )
}
