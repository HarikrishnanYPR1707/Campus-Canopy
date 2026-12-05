import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { FLYOVER, CAMPUS } from '../media'

/**
 * Full-page photographic background.
 *  - Top of the page: real Glasgow aerial photos animated like a drone flyover
 *    (slow push-in + drift, cross-fading on a loop).
 *  - Further down: Strathclyde / George Street photos that step in stop-motion
 *    style as each section scrolls into view.
 * A light veil keeps text readable; the 3D canvas and content sit on top.
 */
export default function Backdrop() {
  const root = useRef()
  const [caption, setCaption] = useState(FLYOVER[0])

  useGSAP(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const fly = gsap.utils.toArray('.bd-fly')
    const camp = gsap.utils.toArray('.bd-camp')
    gsap.set([...fly, ...camp], { autoAlpha: 0 })
    gsap.set(fly[0], { autoAlpha: 1 })

    /* ---------- Drone flyover loop ---------- */
    const HOLD = 7.5 // seconds each aerial is on screen
    const FADE = 1.8
    const loop = gsap.timeline({ repeat: -1, paused: reduce })
    fly.forEach((el, i) => {
      const dir = i % 2 ? 1 : -1
      const start = i * HOLD
      // continuous "drone" motion across the shot's whole visible time
      loop.fromTo(el.querySelector('.bd-img'),
        { scale: 1.28, xPercent: -3 * dir, yPercent: 3, rotation: -0.6 * dir },
        { scale: 1.06, xPercent: 3 * dir, yPercent: -2, rotation: 0.6 * dir, duration: HOLD + FADE * 2, ease: 'none' },
        Math.max(0, start - FADE))
      if (i > 0) {
        loop.to(el, { autoAlpha: 1, duration: FADE, ease: 'power1.inOut', onStart: () => setCaption(FLYOVER[i]) }, start - FADE)
        loop.to(fly[i - 1], { autoAlpha: 0, duration: FADE, ease: 'power1.inOut' }, start - FADE)
      }
    })
    // close the loop: last aerial fades back into the first
    const end = fly.length * HOLD
    loop.to(fly[0], { autoAlpha: 1, duration: FADE, onStart: () => setCaption(FLYOVER[0]) }, end - FADE)
      .to(fly[fly.length - 1], { autoAlpha: 0, duration: FADE }, end - FADE)

    /* ---------- Scroll: switch between flyover and campus stop-motion ---------- */
    let mode = 'fly'
    const showCampus = (i) => {
      mode = 'camp'
      loop.pause()
      gsap.to(fly, { autoAlpha: 0, duration: 0.5, overwrite: 'auto' })
      camp.forEach((el, j) => {
        if (j === i) {
          // stop-motion entrance: a few hard steps rather than a smooth glide
          gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: 'steps(4)', overwrite: 'auto' })
          gsap.fromTo(el.querySelector('.bd-img'),
            { scale: 1.12, rotation: j % 2 ? 1.2 : -1.2, xPercent: j % 2 ? 2 : -2 },
            { scale: 1.04, rotation: 0, xPercent: 0, duration: reduce ? 0 : 0.9, ease: 'steps(6)', overwrite: 'auto' })
        } else {
          gsap.to(el, { autoAlpha: 0, duration: 0.3, ease: 'steps(3)', overwrite: 'auto' })
        }
      })
      setCaption(CAMPUS[i])
    }
    const showFly = () => {
      if (mode === 'fly') return
      mode = 'fly'
      gsap.to(camp, { autoAlpha: 0, duration: 0.4, overwrite: 'auto' })
      // resume the flyover from the shot it was on
      const idx = Math.floor((loop.time() % end) / HOLD) % fly.length
      gsap.to(fly[idx], { autoAlpha: 1, duration: 0.6, overwrite: 'auto' })
      setCaption(FLYOVER[idx])
      if (!reduce) loop.play()
    }

    // Which campus photo goes with which section (in page order)
    const map = [['#stations', 0], ['#why', 1], ['#faq', 2], ['#cta', 3]]
    map.forEach(([sel, i], n) => {
      ScrollTrigger.create({
        trigger: sel, start: 'top 60%', end: 'bottom 60%',
        onEnter: () => showCampus(i % camp.length),
        onEnterBack: () => showCampus(i % camp.length),
        onLeaveBack: n === 0 ? showFly : undefined,
      })
    })

    /* ---------- Veil: lighter over the hero, stronger behind text ---------- */
    gsap.fromTo('.bd-veil', { '--veil': 0.38 }, {
      '--veil': 0.8, ease: 'none',
      scrollTrigger: { trigger: '#manifesto', start: 'top bottom', end: 'top 30%', scrub: true },
    })
  }, { scope: root })

  return (
    <div className="backdrop" ref={root} aria-hidden="true">
      {FLYOVER.map((m) => (
        <div className="bd-slide bd-fly" key={m.id}><div className="bd-img" style={{ backgroundImage: `url(${m.src})`, backgroundPosition: m.pos || 'center' }} /></div>
      ))}
      {CAMPUS.map((m) => (
        <div className="bd-slide bd-camp" key={m.id}><div className="bd-img" style={{ backgroundImage: `url(${m.src})`, backgroundPosition: m.pos || 'center' }} /></div>
      ))}
      <div className="bd-veil" />
      {/* caption sits above the page content so it is always legible */}
      <div className="bd-caption">
        <b>{caption.place}</b>
        <span>Photo: {caption.author} · {caption.license}</span>
      </div>
    </div>
  )
}
