import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import { S, KEYS, app } from './state'
import { Cursor } from './components/ui'
import { Preloader, Nav, Hero, Marquee, Manifesto, How, Pricing, Stations, Why, Faq, Cta, Footer } from './components/Sections'
import StationModal from './components/StationModal'

const Scene = lazy(() => import('./components/Scene'))

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function App() {
  const root = useRef()
  const [modal, setModal] = useState(null)
  const reduce = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  // Smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    // Smooth scrolling stays on even when the OS asks for reduced motion
    // (Windows turns that on whenever "Animation effects" is off).
    const lenis = new Lenis({
      lerp: reduce ? 0.1 : 0.075, // lower = softer, longer glide
      respectReducedMotion: false, // Lenis would otherwise switch itself off
      smoothWheel: true,
      wheelMultiplier: 0.9,
      syncTouch: true,      // smooth scrolling on phones and tablets too
      syncTouchLerp: 0.085,
      touchMultiplier: 1.3,
    })
    app.lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(raf)
    lenis.stop()
    return () => { gsap.ticker.remove(raf); lenis.destroy(); app.lenis = null }
  }, [reduce])

  useGSAP(() => {
    /* ---------- Intro ---------- */
    const num = document.getElementById('pl-num')
    const c = { v: 0 }
    // Measure the browser's scrollbar width (0 for overlay scrollbars on Mac/phones)
    const probe = document.createElement('div')
    probe.style.cssText = 'position:absolute;top:-9999px;width:100px;height:100px;overflow:scroll'
    document.body.appendChild(probe)
    document.documentElement.style.setProperty('--sbw', probe.offsetWidth - probe.clientWidth + 'px')
    probe.remove()

    // Unlocks scrolling and shows the scrollbar, right after the loader has gone
    const unlock = () => { app.lenis?.start(); document.documentElement.classList.remove('is-loading') }
    const LOAD = reduce ? 0.4 : 3.6 // seconds for the 0 → 100 counter
    const intro = gsap.timeline({ onComplete: unlock })
    document.documentElement.classList.add('is-loading')
    intro
      .to(c, { v: 100, duration: LOAD, ease: 'power2.inOut', onUpdate: () => (num.textContent = Math.round(c.v)) })
      .to('.pl-bar span', { scaleX: 1, duration: LOAD, ease: 'power2.inOut' }, 0)
      .to('.pl-inner', { y: -40, opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.35') // brief hold on 100%
      .to('.pl-curtain.c1', { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '-=0.1')
      .to('.pl-curtain.c2', { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '<0.1')
      .set('.preloader', { display: 'none' })
      .call(unlock)
      .from('.hero-title .ch', { yPercent: 115, rotate: 10, duration: 1.2, stagger: 0.03, ease: 'expo.out' }, '-=0.6')
      .to(S, { open: 1, duration: 2.2, ease: 'elastic.out(1, 0.45)' }, '<')
      .to(S, { rain: 1, duration: 2.5, ease: 'power1.in' }, '<')
      .from('.hero .fade', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out' }, '<0.4')
      .from('.nav-shell nav', { y: -100, opacity: 0, duration: 1, ease: 'expo.out' }, '<')

    /* ---------- Scroll progress bar ---------- */
    gsap.to('.scroll-progress', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    })

    /* ---------- Hero exits ---------- */
    gsap.to('.hero-inner', {
      yPercent: -18, opacity: 0.15, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    })

    /* ---------- How: horizontal scroll on desktop (created first: pins shift everything below) ---------- */
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const track = document.querySelector('.how-track')
      const dist = () => track.scrollWidth - window.innerWidth
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: '.how', pin: '.how-pin', scrub: 1, start: 'top top',
          end: () => '+=' + dist(), invalidateOnRefresh: true,
        },
      })
      gsap.to('.how-progress span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.how', start: 'top top', end: () => '+=' + dist(), scrub: true } })
      gsap.utils.toArray('.how-card').forEach((card) => {
        gsap.from(card, {
          rotationY: -35, rotationZ: 4, y: 80, opacity: 0.2, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 100%', end: 'left 45%', scrub: true },
        })
        gsap.from(card.querySelector('.how-n'), {
          xPercent: 60, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        })
      })
    })

    /* ---------- Generic reveals ---------- */
    gsap.utils.toArray('.split-reveal').forEach((el) => {
      gsap.from(el.querySelectorAll('.ch'), {
        yPercent: 115, rotate: 6, duration: 1.1, stagger: 0.018, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
      })
    })
    gsap.set('.up', { y: 50, opacity: 0 })
    ScrollTrigger.batch('.up', {
      start: 'top 88%',
      onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 1.1, stagger: 0.1, ease: 'expo.out', overwrite: true }),
    })

    /* ---------- Manifesto: words light up as you scroll ---------- */
    gsap.fromTo('.mf-text .w', { opacity: 0.12 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.mf-text', start: 'top 80%', end: 'bottom 45%', scrub: true },
    })

    /* ---------- 3D choreography: umbrella moves between sections ---------- */
    const order = ['manifesto', 'how', 'pricing', 'stations', 'why', 'cta']
    let prev = KEYS.hero
    order.forEach((id) => {
      const to = KEYS[id]
      gsap.fromTo(S, { ...prev }, {
        ...to, ease: 'power1.inOut', immediateRender: false,
        scrollTrigger: { trigger: '#' + id, start: 'top bottom', end: 'top 25%', scrub: 1.2 },
      })
      prev = to
    })

    /* ---------- Sun comes out at the end ---------- */
    gsap.fromTo('.sun', { yPercent: 60, scale: 0.6 }, {
      yPercent: 0, scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'center center', scrub: true },
    })
    gsap.to(document.body, {
      backgroundColor: '#FFF1C7', ease: 'none',
      scrollTrigger: { trigger: '.cta', start: 'top 80%', end: 'center center', scrub: true },
    })

    /* ---------- Bento + footer ---------- */
    gsap.from('.b-card', {
      y: 120, rotation: (i) => (i % 2 ? 4 : -4), opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out',
      scrollTrigger: { trigger: '.bento', start: 'top 85%' },
    })
    gsap.from('.foot-word span', {
      yPercent: 100, duration: 1.2, stagger: 0.06, ease: 'expo.out',
      scrollTrigger: { trigger: '.footer', start: 'top 85%' },
    })

    // Fonts change line heights → recalc trigger positions once they're in
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, { scope: root })

  const openStation = (list, index, el) => {
    const r = el.getBoundingClientRect()
    setModal({ list, index, origin: { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
  }

  return (
    <div ref={root}>
      <Suspense fallback={null}><Scene /></Suspense>
      <div className="grain" aria-hidden="true" />
      <div className="scroll-progress" aria-hidden="true" />
      <Cursor />
      <Preloader />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Manifesto />
        <How />
        <Pricing />
        <Stations onOpen={openStation} />
        <Why />
        <Faq />
        <Cta />
      </main>
      <Footer />
      {modal && <StationModal key={modal.list[modal.index].name} data={modal} onClose={() => setModal(null)} />}
    </div>
  )
}
