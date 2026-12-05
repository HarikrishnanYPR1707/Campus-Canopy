import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Icon, Split, Magnetic } from './ui'
import { STATIONS, PRICE_PER_DAY, CAP, FAQS } from '../data'
import { app } from '../state'

const go = (id) => (e) => {
  e.preventDefault()
  const el = document.querySelector(id)
  if (!el) return
  if (app.lenis) app.lenis.scrollTo(el, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else el.scrollIntoView({ behavior: 'smooth' })
}

/* ---------------- Preloader ---------------- */
export function Preloader() {
  return (
    <div className="preloader" aria-hidden="true">
      <div className="pl-inner">
        <div className="pl-logo"><span className="logo-mark"><Icon.umb /></span>Campus Canopy</div>
        <div className="pl-count"><span id="pl-num">0</span><i>%</i></div>
        <div className="pl-bar"><span /></div>
        <p className="pl-note">Checking the forecast… it's raining.</p>
      </div>
      <div className="pl-curtain c1" />
      <div className="pl-curtain c2" />
    </div>
  )
}

/* ---------------- Nav ---------------- */
export function Nav() {
  const ref = useRef()
  useGSAP(() => {
    const show = gsap.quickTo(ref.current, 'yPercent', { duration: 0.5, ease: 'power3' })
    ScrollTrigger.create({
      start: 120,
      end: 'max',
      onUpdate: (self) => show(self.direction === 1 ? -160 : 0),
      onLeaveBack: () => show(0),
    })
  })
  return (
    <div className="nav-shell" ref={ref}>
      <nav aria-label="Main">
        <a href="#top" onClick={go('#top')} className="logo" aria-label="Campus Canopy home">
          <span className="logo-mark"><Icon.umb /></span><span className="logo-text">Campus Canopy</span>
        </a>
        <ul className="nav-links">
          <li><a href="#how" onClick={go('#how')}>How it works</a></li>
          <li><a href="#pricing" onClick={go('#pricing')}>Pricing</a></li>
          <li><a href="#faq" onClick={go('#faq')}>FAQ</a></li>
          <li><a href="#stations" onClick={go('#stations')} className="btn btn-ink btn-sm">Find a station</a></li>
        </ul>
      </nav>
    </div>
  )
}

/* ---------------- Hero ---------------- */
export function Hero() {
  return (
    <section className="hero" id="top">
      <div className="wrap hero-inner">
        <div className="pill fade"><b>New</b> For University of Strathclyde students</div>
        <h1 className="hero-title">
          <Split text="Stay dry," className="line" />
          <Split text="Strathclyde." className="line it" />
        </h1>
        <div className="hero-bottom">
          <p className="lead fade">
            Scan a station on campus, borrow a sturdy umbrella from £1, and drop it back at any station when the sky clears.
          </p>
          <div className="hero-cta fade">
            <Magnetic><a href="#stations" onClick={go('#stations')} className="btn btn-sun" data-cursor="Go">Find a station <Icon.arrow /></a></Magnetic>
            <Magnetic><a href="#how" onClick={go('#how')} className="btn btn-line">How it works</a></Magnetic>
          </div>
        </div>
        <div className="hero-stats fade">
          <div><b>£1</b><span>per 24 hours</span></div>
          <div><b>{STATIONS.length}</b><span>campus stations</span></div>
          <div><b>Any</b><span>station to return</span></div>
        </div>
      </div>
      <div className="scroll-cue fade" aria-hidden="true"><span />Scroll</div>
    </section>
  )
}

/* ---------------- Velocity marquee ---------------- */
export function Marquee() {
  const rows = useRef([])
  useGSAP(() => {
    const wrap = gsap.utils.wrap(-50, 0)
    const pos = [0, -25]
    let dir = 1
    let boost = 0
    ScrollTrigger.create({
      onUpdate: (self) => {
        dir = self.direction
        boost = Math.min(Math.abs(self.getVelocity()) / 120, 18)
      },
    })
    const skewTo = rows.current.map((r) => gsap.quickTo(r, 'skewX', { duration: 0.6, ease: 'power3' }))
    const tick = (_, dt) => {
      boost *= 0.92
      rows.current.forEach((r, i) => {
        const sign = i === 0 ? -1 : 1
        pos[i] = wrap(pos[i] + sign * dir * (0.0025 + boost * 0.0006) * dt)
        gsap.set(r, { xPercent: pos[i] })
        skewTo[i](sign * dir * -Math.min(boost, 10))
      })
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  })
  const a = ['Scan', 'Borrow', 'Stay dry', 'Return anywhere', 'From £1', 'Made for Strathclyde']
  const b = ['Library', 'TIC', 'Royal College', 'Livingstone Tower', 'James Weir', 'Strathclyde Sport']
  return (
    <div className="marquee" aria-hidden="true">
      <div className="mq-row yellow"><div className="mq-track" ref={(e) => (rows.current[0] = e)}>{[...a, ...a, ...a, ...a].map((t, i) => <span key={i}>{t}<Icon.umb /></span>)}</div></div>
      <div className="mq-row ink"><div className="mq-track" ref={(e) => (rows.current[1] = e)}>{[...b, ...b, ...b, ...b].map((t, i) => <span key={i}>{t}<i>✦</i></span>)}</div></div>
    </div>
  )
}

/* ---------------- Manifesto ---------------- */
export function Manifesto() {
  return (
    <section className="manifesto" id="manifesto">
      <div className="wrap">
        <p className="eyebrow up">The problem</p>
        <Split
          as="p"
          mode="words"
          className="mf-text"
          text="It's Glasgow. It's going to rain. You've got a 9am in Royal College, a lab in James Weir and the walk to the library in between. Buying a new umbrella every time you forget yours isn't a plan. Borrowing one is."
        />
      </div>
    </section>
  )
}

/* ---------------- How it works (horizontal) ---------------- */
const STEPS = [
  { n: '01', icon: Icon.phone, title: 'Get the app', text: 'Download Campus Canopy, sign up in a couple of minutes, and add a payment card once.', tone: 'sun' },
  { n: '02', icon: Icon.qr, title: 'Scan a station', text: 'Scan the QR code on any campus station and an umbrella is released.', tone: 'azure' },
  { n: '03', icon: Icon.umb, title: 'Stay dry', text: 'Lecture, lab, lunch or the walk home. Keep it as long as you need.', tone: 'paper' },
  { n: '04', icon: Icon.ret, title: 'Return anywhere', text: 'Dock it at any station and scan again. Your rental ends right there.', tone: 'ink' },
]
export function How() {
  return (
    <section className="how" id="how">
      <div className="how-pin">
        <div className="how-track">
          <div className="how-intro">
            <p className="eyebrow">How it works</p>
            <h2 className="split-reveal"><Split text="Dry in under" /> <Split text="a minute." className="it" /></h2>
            <p className="lead">No queues, no desks, no deposits to chase. Four steps between you and a dry walk to class.</p>
            <div className="how-hint"><Icon.arrow /> Keep scrolling</div>
          </div>
          {STEPS.map((s) => (
            <article className={`how-card tone-${s.tone}`} key={s.n}>
              <div className="how-n">{s.n}</div>
              <div className="how-ico"><s.icon /></div>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="how-progress"><span /></div>
      </div>
    </section>
  )
}

/* ---------------- Pricing ---------------- */
export function Pricing() {
  const [days, setDays] = useState(1)
  const totalRef = useRef()
  const shown = useRef({ v: 1 })
  const cost = Math.min(days * PRICE_PER_DAY, CAP)
  const capped = days * PRICE_PER_DAY >= CAP

  useEffect(() => {
    gsap.to(shown.current, {
      v: cost, duration: 0.6, ease: 'power3.out',
      onUpdate: () => { if (totalRef.current) totalRef.current.textContent = '£' + Math.round(shown.current.v) },
    })
    gsap.fromTo(`.pips .pip:nth-child(${days})`, { scale: 0.5 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' })
  }, [cost, days])

  const msg = days === 1
    ? 'Borrow before your 9am and return after your last class.'
    : !capped ? 'Return it any time. You only pay for the days you have it.'
      : `You've reached the £${CAP} cap, so the umbrella is now yours to keep.`

  return (
    <section className="pricing" id="pricing">
      <div className="wrap">
        <div className="price-head">
          <div>
            <p className="eyebrow up">Pay per use</p>
            <h2 className="split-reveal"><Split text="Only pay" /> <Split text="when it rains." className="it" /></h2>
          </div>
          <p className="lead up">No subscription and no sign-up fee. You pay for the days you have an umbrella, and nothing when you don't.</p>
        </div>

        <div className="price-grid">
          <div className="card price-card up">
            <div className="price-big"><span className="cur">£</span><span className="num">1</span></div>
            <p className="per">per 24 hours</p>
            <ul className="ticks">
              <li>First 24 hours: £1</li>
              <li>Each extra 24 hours: £1</li>
              <li>Charges stop at £{CAP}. After that, the umbrella is yours to keep.</li>
              <li>Return to any station, not just the one you took it from.</li>
            </ul>
          </div>

          <div className="card calc up">
            <div className="calc-head">
              <label htmlFor="days">How long will you keep it?</label>
              <output htmlFor="days">{days} {days === 1 ? 'day' : 'days'}</output>
            </div>
            <input
              type="range" id="days" min="1" max="14" value={days}
              onChange={(e) => setDays(+e.target.value)}
              style={{ '--p': ((days - 1) / 13) * 100 + '%' }}
              aria-describedby="calc-msg"
            />
            <div className="pips" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <span key={i} className={`pip ${i < days ? 'on' : ''} ${i >= CAP ? 'free' : ''}`}><Icon.umb /></span>
              ))}
            </div>
            <div className="total">
              <small>You'd pay</small>
              <b ref={totalRef}>£1</b>
            </div>
            <p className="calc-msg" id="calc-msg" aria-live="polite">{msg}</p>
          </div>
        </div>
        <p className="fine up">Example pricing. Final prices and terms are confirmed in the app before you borrow.</p>
      </div>
    </section>
  )
}

/* ---------------- Stations ---------------- */
function StationCard({ s, i, onOpen }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    if (!matchMedia('(pointer:fine)').matches) return
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      ry((px - 0.5) * 16)
      rx((0.5 - py) * 16)
      el.style.setProperty('--gx', px * 100 + '%')
      el.style.setProperty('--gy', py * 100 + '%')
    }
    const leave = () => { rx(0); ry(0) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [])
  return (
    <button ref={ref} className="st" data-cursor="Map" onClick={(e) => onOpen(i, e.currentTarget)} aria-label={`View ${s.name} on the map`}>
      <span className="st-glow" />
      <span className="st-top">
        <span className={`tag ${s.type}`}>{s.tag}</span>
        <span className="st-num">{String(STATIONS.indexOf(s) + 1).padStart(2, '0')}</span>
      </span>
      <span className="st-name">{s.name}</span>
      <span className="st-where"><Icon.pin />{s.where}</span>
      <span className="st-go"><i><Icon.arrow /></i>View on map</span>
    </button>
  )
}

export function Stations({ onOpen }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const grid = useRef()
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return STATIONS.filter((s) => (filter === 'all' || s.type === filter) && (!t || `${s.name} ${s.where}`.toLowerCase().includes(t)))
  }, [q, filter])

  useGSAP(() => {
    gsap.fromTo(grid.current.children, { y: 40, opacity: 0, rotationX: -25 }, { y: 0, opacity: 1, rotationX: 0, stagger: 0.05, duration: 0.8, ease: 'expo.out' })
  }, { dependencies: [list], scope: grid })

  return (
    <section className="stations" id="stations">
      <div className="wrap">
        <div className="price-head">
          <div>
            <p className="eyebrow up">Find a station</p>
            <h2 className="split-reveal"><Split text="Across John Anderson" /> <Split text="Campus." className="it" /></h2>
          </div>
          <p className="lead up">Stations at the doors of the buildings you use most. Tap one to see it on the map.</p>
        </div>

        <div className="tools up">
          <div className="search">
            <Icon.search />
            <label htmlFor="q" className="sr-only">Search stations</label>
            <input id="q" type="search" placeholder="Search a building, e.g. TIC" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
          </div>
          <div className="seg" role="group" aria-label="Filter stations">
            {['all', 'study', 'teaching', 'sport'].map((f) => (
              <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</button>
            ))}
          </div>
        </div>

        <div className="grid" ref={grid}>
          {list.map((s, i) => <StationCard key={s.name} s={s} i={i} onOpen={(idx, el) => onOpen(list, idx, el)} />)}
        </div>
        {!list.length && <p className="empty">No stations match that search. Try another building name.</p>}
        <p className="note">Station locations are proposed. Live availability will show in the app.</p>
      </div>
    </section>
  )
}

/* ---------------- Why ---------------- */
export function Why() {
  return (
    <section className="why" id="why">
      <div className="wrap">
        <p className="eyebrow up">Why borrow</p>
        <h2 className="split-reveal"><Split text="Better than buying" /> <Split text="another one." className="it" /></h2>
        <div className="bento">
          <div className="b-card b-big">
            <Icon.wind className="b-wind" />
            <h3>Built for Glasgow weather.</h3>
            <p>Sturdy, wind-ready umbrellas, checked and kept in shape between borrows. Not the kind that turns inside out on Rottenrow.</p>
          </div>
          <div className="b-card"><span className="b-ico"><Icon.wallet /></span><h3>Student budget</h3><p>£1 when you need it, instead of a new umbrella every time you leave yours at the flat.</p></div>
          <div className="b-card"><span className="b-ico"><Icon.leaf /></span><h3>Less waste</h3><p>Shared umbrellas get used again and again, so fewer broken ones end up in campus bins.</p></div>
          <div className="b-card"><span className="b-ico"><Icon.pin /></span><h3>Always close</h3><p>Stations sit at the buildings you already go to, so one is never far away.</p></div>
          <div className="b-card b-azure"><span className="b-ico"><Icon.ret /></span><h3>Return anywhere</h3><p>Borrow at the library, drop it at Strathclyde Sport. Any station works.</p></div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- FAQ ---------------- */
function FaqItem({ q, a, open, onToggle, id }) {
  const body = useRef()
  useGSAP(() => {
    gsap.to(body.current, { height: open ? 'auto' : 0, opacity: open ? 1 : 0, duration: 0.6, ease: 'expo.out' })
  }, { dependencies: [open] })
  return (
    <div className={`faq-item ${open ? 'open' : ''}`}>
      <h3>
        <button aria-expanded={open} aria-controls={id} onClick={onToggle}>
          {q}<i aria-hidden="true" />
        </button>
      </h3>
      <div id={id} ref={body} className="faq-body" style={{ height: 0, opacity: 0 }} role="region">
        <p>{a}</p>
      </div>
    </div>
  )
}
export function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="faq" id="faq">
      <div className="wrap faq-grid">
        <div>
          <p className="eyebrow up">FAQ</p>
          <h2 className="split-reveal"><Split text="Questions," /> <Split text="answered." className="it" /></h2>
        </div>
        <div className="up">
          {FAQS.map(([q, a], i) => (
            <FaqItem key={i} id={`faq-${i}`} q={q} a={a} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- CTA + Footer ---------------- */
export function Cta() {
  return (
    <section className="cta" id="cta">
      <div className="sun" aria-hidden="true" />
      <div className="wrap cta-inner">
        <p className="eyebrow">The forecast</p>
        <h2 className="cta-title split-reveal">
          <Split text="Rain's coming." />
          <Split text="It always is." className="it" />
        </h2>
        <p className="lead">Find your nearest station before your next lecture.</p>
        <Magnetic strength={0.5}>
          <a href="#stations" onClick={go('#stations')} className="btn btn-ink btn-lg" data-cursor="Go">Find a station <Icon.arrow /></a>
        </Magnetic>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-word" aria-hidden="true">
          {['Campus', 'Canopy'].map((w) => (
            <div className="fw-line" key={w}>{w.split('').map((c, i) => <span key={i}>{c}</span>)}</div>
          ))}
        </div>
        <div className="foot-row">
          <p>Umbrella borrowing for University of Strathclyde students. Campus Canopy is an independent service and is not affiliated with or endorsed by the University of Strathclyde.</p>
          <a href="#top" onClick={go('#top')} className="btn btn-line btn-sm">Back to top ↑</a>
        </div>
      </div>
    </footer>
  )
}
