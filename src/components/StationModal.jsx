import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Icon } from './ui'
import { mapsQuery } from '../data'
import { app } from '../state'

/**
 * data: { list, index, origin: {x, y} } or null
 */
export default function StationModal({ data, onClose }) {
  const [i, setI] = useState(data.index)
  const [loaded, setLoaded] = useState(false)
  const root = useRef()
  const veil = useRef()
  const card = useRef()
  const closeBtn = useRef()
  const closing = useRef(false)
  const s = data.list[i]
  const multi = data.list.length > 1

  // Open animation + scroll lock + focus
  useEffect(() => {
    const opener = document.activeElement
    app.lenis?.stop()
    const { x, y } = data.origin
    const tl = gsap.timeline()
    tl.fromTo(veil.current, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(150vmax at ${x}px ${y}px)`, duration: 0.9, ease: 'expo.inOut' })
      .fromTo(card.current, { y: 80, opacity: 0, scale: 0.94, rotationX: 12 }, { y: 0, opacity: 1, scale: 1, rotationX: 0, duration: 0.9, ease: 'expo.out' }, '-=0.45')
      .fromTo(card.current.querySelectorAll('.anim'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.6, ease: 'power3.out' }, '-=0.6')
    closeBtn.current.focus({ preventScroll: true })
    return () => {
      tl.kill()
      app.lenis?.start()
      opener?.focus?.({ preventScroll: true })
    }
  }, [data])

  const close = () => {
    if (closing.current) return
    closing.current = true
    const { x, y } = data.origin
    gsap.timeline({ onComplete: onClose })
      .to(card.current, { y: 60, opacity: 0, scale: 0.96, duration: 0.4, ease: 'power3.in' })
      .to(veil.current, { clipPath: `circle(0px at ${x}px ${y}px)`, duration: 0.7, ease: 'expo.inOut' }, '-=0.15')
  }

  const nav = (d) => {
    const n = (i + d + data.list.length) % data.list.length
    gsap.to(card.current.querySelectorAll('.swap'), {
      x: -d * 30, opacity: 0, duration: 0.2, ease: 'power2.in',
      onComplete: () => {
        setLoaded(false)
        setI(n)
        gsap.fromTo(card.current.querySelectorAll('.swap'), { x: d * 30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.04 })
      },
    })
  }

  // Keyboard: Esc, arrows, focus trap
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      else if (multi && e.key === 'ArrowRight') nav(1)
      else if (multi && e.key === 'ArrowLeft') nav(-1)
      else if (e.key === 'Tab') {
        const f = root.current.querySelectorAll('button, a[href], iframe')
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const q = mapsQuery(s)
  return (
    <div className="modal-root" ref={root} role="dialog" aria-modal="true" aria-labelledby="m-name" data-lenis-prevent>
      <div className="modal-veil" ref={veil} onClick={close} />
      <div className="modal-card" ref={card}>
        <div className="modal-map">
          <div className={`map-shimmer ${loaded ? 'hide' : ''}`}>
            <Icon.pin />
            <span>Loading map…</span>
          </div>
          <iframe
            key={s.name}
            title={`Map showing ${s.name}`}
            src={`https://www.google.com/maps?q=${q}&z=17&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className={loaded ? 'loaded' : ''}
            onLoad={() => setLoaded(true)}
          />
          <div className="map-badge anim">Proposed station</div>
        </div>

        <div className="modal-panel">
          <button className="m-close anim" ref={closeBtn} onClick={close} aria-label="Close map" data-cursor="Close"><Icon.close /></button>
          <span className={`tag ${s.type} anim swap`}>{s.tag}</span>
          <h3 id="m-name" className="anim swap">{s.name}</h3>
          <p className="m-where anim swap"><Icon.pin />{s.where}</p>
          <ul className="facts anim">
            <li><span>Borrow</span><b>Scan the station QR</b></li>
            <li><span>Price</span><b>£1 per 24 hours</b></li>
            <li><span>Return</span><b>Any campus station</b></li>
          </ul>
          <div className="m-actions anim">
            <a className="btn btn-sun" href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noopener noreferrer">Get directions <Icon.arrow /></a>
            <a className="btn btn-line" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
          </div>
          {multi && (
            <div className="m-pager anim">
              <button onClick={() => nav(-1)}><Icon.left /> Previous</button>
              <span>{i + 1} / {data.list.length}</span>
              <button onClick={() => nav(1)}>Next <Icon.arrow /></button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
