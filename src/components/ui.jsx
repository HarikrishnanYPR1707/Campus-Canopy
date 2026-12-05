import { Fragment, useEffect, useRef } from 'react'
import gsap from 'gsap'

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
export const Icon = {
  arrow: (p) => <svg viewBox="0 0 24 24" {...P} strokeWidth={2.2} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>,
  left: (p) => <svg viewBox="0 0 24 24" {...P} strokeWidth={2.2} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>,
  pin: (p) => <svg viewBox="0 0 24 24" {...P} {...p}><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.6" /></svg>,
  umb: (p) => <svg viewBox="0 0 24 24" {...P} {...p}><path d="M2.5 12a9.5 9.5 0 0 1 19 0z" /><path d="M12 12v6.5a2 2 0 0 1-4 0" /><path d="M12 2.5V1.5" /></svg>,
  phone: (p) => <svg viewBox="0 0 24 24" {...P} {...p}><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M11 18h2" /></svg>,
  qr: (p) => <svg viewBox="0 0 24 24" {...P} {...p}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><path d="M14 14h3v3M21 14v.01M14 21h7v-4" /></svg>,
  ret: (p) => <svg viewBox="0 0 24 24" {...P} {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>,
  leaf: (p) => <svg viewBox="0 0 24 24" {...P} {...p}><path d="M11 20A7 7 0 0 1 4 13c0-6 5-9 16-10-1 11-4 16-9 17z" /><path d="M4 21c3-6 6-9 11-12" /></svg>,
  wallet: (p) => <svg viewBox="0 0 24 24" {...P} {...p}><rect x="2.5" y="6" width="19" height="14" rx="3" /><path d="M16.5 13h.01M2.5 10h19M6 6l9-3 1.5 3" /></svg>,
  close: (p) => <svg viewBox="0 0 24 24" {...P} strokeWidth={2.4} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  search: (p) => <svg viewBox="0 0 24 24" {...P} strokeWidth={2.2} {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>,
  wind: (p) => <svg viewBox="0 0 24 24" {...P} {...p}><path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7" /></svg>,
}

/** Splits text into masked words/chars so GSAP can animate them. */
export function Split({ text, as: Tag = 'span', className = '', mode = 'chars' }) {
  const words = text.split(' ')
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w-mask" aria-hidden="true">
            {mode === 'words' ? (
              <span className="w">{w}</span>
            ) : (
              <span className="w">
                {[...w].map((c, j) => <span className="ch" key={j}>{c}</span>)}
              </span>
            )}
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Tag>
  )
}

/** Wraps a child so it is pulled towards the pointer. */
export function Magnetic({ children, strength = 0.35 }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    if (!matchMedia('(pointer:fine)').matches) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * strength)
      yTo((e.clientY - (r.top + r.height / 2)) * strength)
    }
    const leave = () => { xTo(0); yTo(0) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [strength])
  return <span ref={ref} className="magnetic">{children}</span>
}

/** Custom cursor: dot + ring that grows and shows a label over [data-cursor] elements. */
export function Cursor() {
  const dot = useRef()
  const ring = useRef()
  const label = useRef()
  useEffect(() => {
    if (!matchMedia('(pointer:fine)').matches) return
    document.documentElement.classList.add('has-cursor')
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.5, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.5, ease: 'power3' })
    let shown = false
    const move = (e) => {
      if (!shown) { shown = true; gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY }); gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3 }) }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY)
    }
    const over = (e) => {
      const t = e.target.closest('[data-cursor], a, button, input, summary')
      const txt = t?.getAttribute?.('data-cursor') || ''
      label.current.textContent = txt
      gsap.to(ring.current, { scale: t ? (txt ? 2.6 : 1.7) : 1, backgroundColor: txt ? '#FFC93C' : 'rgba(255,201,60,0)', duration: 0.4, ease: 'power3' })
      gsap.to(dot.current, { scale: t ? 0 : 1, duration: 0.3 })
    }
    const down = () => gsap.to(ring.current, { scale: '-=0.3', duration: 0.15, yoyo: true, repeat: 1 })
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    window.addEventListener('pointerdown', down)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', down)
    }
  }, [])
  return (
    <>
      <div className="cursor-ring" ref={ring} aria-hidden="true"><span ref={label} /></div>
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
    </>
  )
}
