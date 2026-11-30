import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import './PortfolioSplash.css'

export function PortfolioSplash({ onComplete }: { onComplete: () => void }) {
  const drawing = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [departing, setDeparting] = useState(false)
  const [landing, setLanding] = useState(false)
  useLayoutEffect(() => {
    if (ready) document.getElementById('startup-splash')?.remove()
  }, [ready])
  useEffect(() => {
    let cancelled = false
    let handoff = 0
    let finish = 0
    let flight: Animation | undefined
    const priorOverflow = document.body.style.overflow
    const priorRestoration = history.scrollRestoration
    history.scrollRestoration = 'manual'
    document.body.style.overflow = 'hidden'
    document.documentElement.classList.add('has-portfolio-splash')
    const image = new Image()
    image.src = '/images/nebor-profile.jpg-removebg-preview.png'
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cap = 0
    const timeout = new Promise<void>(resolve => { cap = window.setTimeout(resolve, 800) })
    // HTML already paints the original art; unrelated page fonts must not delay its animation.
    void Promise.race([image.decode().catch(() => {}), timeout]).then(() => {
      window.clearTimeout(cap)
      if (cancelled) return
      if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
      setReady(true)
      handoff = window.setTimeout(() => {
        setDeparting(true)
        const target = document.querySelector<HTMLElement>('.hero-illustration .guitar-art')
        if (reduced || window.location.pathname !== '/' || !target || !drawing.current) return
        const to = target.getBoundingClientRect()
        const from = drawing.current.getBoundingClientRect()
        if (to.bottom <= 0 || to.top >= window.innerHeight || !to.width || !from.width) return
        setLanding(true)
        flight = drawing.current.animate([
          { transform: 'translate3d(0,0,0) scale(1)' },
          { transform: `translate3d(${to.left + to.width / 2 - from.left - from.width / 2}px,${to.top + to.height / 2 - from.top - from.height / 2}px,0) scale(${to.width / from.width})` },
        ], { duration: 500, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' })
      }, reduced ? 150 : 1500)
      finish = window.setTimeout(onComplete, reduced ? 400 : 2000)
    })
    return () => {
      cancelled = true
      window.clearTimeout(cap)
      window.clearTimeout(handoff)
      window.clearTimeout(finish)
      flight?.cancel()
      document.body.style.overflow = priorOverflow
      history.scrollRestoration = priorRestoration
      document.documentElement.classList.remove('has-portfolio-splash')
    }
  }, [onComplete])
  return <div className={`portfolio-splash${ready ? ' running' : ''}${departing ? ' is-departing' : ''}${landing ? ' is-landing' : ''}`} role="status" aria-label="Welcome to The Nebor Journal">
    <div className="splash-paper" />
    <div className="splash-composition">
      <div className="splash-portrait" aria-hidden="true">
        <div className="splash-drawing" ref={drawing}><svg viewBox="0 0 500 497" xmlns="http://www.w3.org/2000/svg"><defs>
<filter id="splash-drawing-ink" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feFlood floodColor="currentColor" result="ink"/><feComposite in="ink" in2="SourceAlpha" operator="in"/></filter>
<clipPath id="splash-head-region"><path d="M87 27H276V211L247 237H139L112 215Z"/></clipPath>
<clipPath id="splash-left-lens-region"><path d="M132 145H181V172H132Z"/></clipPath>
<mask id="splash-body-only" maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="497"><rect width="500" height="497" fill="white"/><path d="M87 27H276V211L247 237H139L112 215Z" fill="black"/></mask>
<mask id="splash-expression" maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="497"><rect width="500" height="497" fill="white"/><path d="M132 145H181V172H132Z" fill="black"/><path className="face-cover mouth-cut" d="M166 184H207V209H166Z" fill="black"/></mask></defs>
<image href="/images/nebor-profile.jpg-removebg-preview.png" width="500" height="497" filter="url(#splash-drawing-ink)" mask="url(#splash-body-only)"/>
<g className="head-rig"><g clipPath="url(#splash-head-region)"><image href="/images/nebor-profile.jpg-removebg-preview.png" width="500" height="497" filter="url(#splash-drawing-ink)" mask="url(#splash-expression)"/><g className="glasses-lens" clipPath="url(#splash-left-lens-region)"><image href="/images/nebor-profile.jpg-removebg-preview.png" width="500" height="497" filter="url(#splash-drawing-ink)"/></g><path className="smile" d="M173 194Q188 204 203 191M172 192l-2 3"/></g></g></svg></div>
        <span className="particle note" style={{'--x': '27%', '--y': '49%', '--dx': '-135px', '--dy': '-100px', '--turn': '-15deg', '--size': '34px', '--delay': '.50s'} as CSSProperties}>{'♬'}</span>
        <span className="particle note" style={{'--x': '65%', '--y': '49%', '--dx': '140px', '--dy': '-125px', '--turn': '14deg', '--size': '39px', '--delay': '.50s'} as CSSProperties}>{'♪'}</span>
        <span className="particle note" style={{'--x': '25%', '--y': '61%', '--dx': '-150px', '--dy': '-5px', '--turn': '-9deg', '--size': '29px', '--delay': '.50s'} as CSSProperties}>{'♯'}</span>
        <span className="particle note" style={{'--x': '70%', '--y': '58%', '--dx': '140px', '--dy': '3px', '--turn': '18deg', '--size': '33px', '--delay': '.50s'} as CSSProperties}>{'♫'}</span>
        <span className="particle note" style={{'--x': '29%', '--y': '69%', '--dx': '-118px', '--dy': '98px', '--turn': '-18deg', '--size': '31px', '--delay': '.50s'} as CSSProperties}>{'♩'}</span>
        <span className="particle note" style={{'--x': '68%', '--y': '70%', '--dx': '125px', '--dy': '94px', '--turn': '9deg', '--size': '29px', '--delay': '.50s'} as CSSProperties}>{'♭'}</span>
        <span className="particle note" style={{'--x': '41%', '--y': '54%', '--dx': '0px', '--dy': '-145px', '--turn': '10deg', '--size': '30px', '--delay': '.50s'} as CSSProperties}>{'𝄞'}</span>
        <span className="particle note" style={{'--x': '44%', '--y': '72%', '--dx': '-35px', '--dy': '143px', '--turn': '-12deg', '--size': '26px', '--delay': '.50s'} as CSSProperties}>{'♪'}</span>
        <span className="particle" style={{'--x': '34%', '--y': '55%', '--dx': '-80px', '--dy': '-155px', '--turn': '-10deg', '--size': '24px', '--delay': '.50s'} as CSSProperties}>{'▶'}</span>
        <span className="particle note" style={{'--x': '22%', '--y': '53%', '--dx': '-155px', '--dy': '-52px', '--turn': '-14deg', '--size': '30px', '--delay': '.50s'} as CSSProperties}>{'♬'}</span>
        <span className="particle note" style={{'--x': '74%', '--y': '51%', '--dx': '145px', '--dy': '-55px', '--turn': '12deg', '--size': '28px', '--delay': '.50s'} as CSSProperties}>{'♫'}</span>
        <span className="particle note" style={{'--x': '61%', '--y': '66%', '--dx': '65px', '--dy': '145px', '--turn': '14deg', '--size': '28px', '--delay': '.50s'} as CSSProperties}>{'♩'}</span>
      </div>
      <h2 className="splash-brand">The Nebor Journal</h2>
      <p className="splash-tagline">Some stories need a melody.</p>
    </div>
  </div>
}
