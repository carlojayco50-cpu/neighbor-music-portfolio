import React, { useState, useEffect, useRef, useCallback } from 'react'
import { ArrowUp, Play, Music, Video, Smartphone, Sliders } from 'lucide-react'
import { ThemeProvider } from './app/components/ThemeProvider'
import { ThemeToggle } from './app/components/ThemeToggle'
import { MusicProvider, ListeningDesk, useMusic } from './app/components/ListeningDesk'
import { GlobalPaperBackground } from './app/components/GlobalPaperBackground'
import { MusicSection } from './app/components/MusicSection'
import { VideoSection } from './app/components/VideoSection'
import { ChordLab } from './app/components/ChordLab'
import { PortfolioSplash } from './app/components/PortfolioSplash'
import { Reveal } from './app/components/motion'
import { musicTracks } from './data/site'

function Edition() {
  const [splashActive, setSplashActive] = useState(true)
  const finishSplash = useCallback(() => setSplashActive(false), [])
  const headerRef = useRef(null)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('music')
  const { listen } = useMusic()

  const sections = [
    { id: 'music', label: 'Music', Icon: Music },
    { id: 'youtube', label: 'Videos', Icon: Video },
    { id: 'tiktok', label: 'TikTok', Icon: Smartphone },
    { id: 'lab', label: 'Lab', Icon: Sliders },
  ]

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const threshold = window.innerWidth <= 1000 ? 80 : 180
      const isScrolled = window.scrollY >= threshold
      setScrolled(isScrolled)

      const sectionIds = ['music', 'youtube', 'tiktok', 'lab']
      let current = 'music'
      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= window.innerHeight * 0.4) {
            current = id
          }
        }
      }
      setActiveSection(current)
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <>
      <GlobalPaperBackground />
      {splashActive && <PortfolioSplash onComplete={finishSplash} />}
      <div inert={splashActive}>
      <a className="skip-link" href="#main-content">Skip to content</a>

      <div className={`edition-sheet${scrolled ? ' is-rail-active' : ''}`}>
        {/* Edition Header */}
        <header ref={headerRef} className="edition-header">
          <div className="folio">
            <span>Music &amp; Videos Portfolio</span>
            <span>MANILA, PH</span>
            <span>Some stories need a melody.</span>
            <ThemeToggle />
          </div>

          <div className="masthead-nav">
            <a className="edition-brand" href="#hero" aria-label="The Nebor Journal, home">
              <span className="edition-brand-mark" aria-hidden="true" />
              <span className="edition-brand-copy">
                <b>The Nebor Journal</b>
                <small>Music &amp; Video Edition · Nebor / Neighbor</small>
              </span>
            </a>

            <a className="edition-brand-compact" href="#hero" aria-label="NEBOR, home">
              <span className="edition-brand-mark" aria-hidden="true" />
              <b>NEBOR</b>
            </a>

            <nav aria-label="Main navigation">
              {sections.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={activeSection === id ? 'location' : undefined}
                >
                  {label}
                </a>
              ))}
            </nav>

            <div className="masthead-compact-theme">
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Main Broadsheet Content */}
        <main id="main-content" tabIndex={-1}>
          {/* Front Page Lead */}
          <section id="hero" className="front-page">
            <div className="hero-copy">
              <div className="hero-heading">
                <p className="meta hero-kicker">
                  ORIGINAL COMPOSITIONS · GUITAR TAKES · VISUAL ESSAYS
                </p>
                <h1>NEBOR</h1>
              </div>
              <div className="hero-bio">
                <p className="hero-intro drop-cap">
                  Some stories need a melody. A dedicated creative journal of original acoustic releases, official YouTube music videos, short-form reels, and music theory experiments by Nebor / Neighbor.
                </p>
                <div className="hero-actions">
                  <button
                    type="button"
                    onClick={() => {
                      listen(musicTracks[0])
                      document.getElementById('music')?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  >
                    <Play size={15} /> Listen to originals
                  </button>
                  <a href="#youtube">
                    YouTube collection ↗
                  </a>
                  <a href="#tiktok">
                    TikTok clips ↗
                  </a>
                  <a href="#lab">
                    Chord Lab ↗
                  </a>
                </div>
              </div>
            </div>

            <figure className="hero-illustration hero-drawing-wrap">
              <button
                type="button"
                className="guitar-button"
                aria-label="Play original acoustic tracks"
                onClick={() => {
                  listen(musicTracks[0])
                  document.getElementById('music')?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                <span className="guitar-art">
                  <img
                    src="/images/nebor-profile.jpg-removebg-preview.png"
                    alt="Nebor with acoustic guitar"
                    width="500"
                    height="497"
                    fetchPriority="high"
                  />
                </span>
                <span className="sketch-play">
                  <Play size={13} fill="currentColor" /> Acoustic takes &amp; chords
                </span>
              </button>
              <figcaption>Nebor / Neighbor · Caloocan City</figcaption>
            </figure>
          </section>

          {/* 01 · Original Music & Liner Notes */}
          <MusicSection />

          {/* 02 & 03 · YouTube Screening Room & TikTok Profile */}
          <VideoSection />

          {/* 04 · Interactive Chord Lab Synthesizer */}
          <section id="lab" className="journal-section">
            <Reveal className="section-heading">
              <h2>Harmonies &amp; progressions</h2>
              <span className="meta">TRANSPOSITION DESK · BROWSER HARMONIZER</span>
            </Reveal>
            <ChordLab />
          </section>
        </main>

        {/* Edition Colophon Footer */}
        <footer className="edition-colophon">
          <a href="#hero">NEBOR</a>
          <p>Some stories need a melody. Original songs on SoundCloud, videos on YouTube &amp; TikTok.</p>
          <p>© 2026 Nebor / Neighbor. All original compositions and videos reserved.</p>
          <a href="#main-content">Back to top ↑</a>
        </footer>
      </div>

      {/* Floating Desktop Side Rail */}
      <aside
        className={`scroll-rail${scrolled ? ' is-visible' : ''}`}
        aria-hidden={!scrolled}
      >
        <a href="#hero" className="rail-brand" aria-label="Nebor home">
          N<span>EBOR</span>
        </a>
        <nav aria-label="Section navigation">
          {sections.map(({ id, label, Icon }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-label={label}
              aria-current={activeSection === id ? 'location' : undefined}
              title={label}
            >
              <Icon size={17} strokeWidth={1.5} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="rail-theme">
          <ThemeToggle />
        </div>
        <button
          className="rail-top"
          type="button"
          aria-label="Back to top"
          title="Back to top"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 'instant'
                : 'smooth',
            })
          }
        >
          <ArrowUp size={17} strokeWidth={1.5} />
          <span>Top</span>
        </button>
      </aside>

      {/* Persistent Listening Desk with Waveform & Modal Songbook */}
      <ListeningDesk />
      </div>
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <MusicProvider>
        <Edition />
      </MusicProvider>
    </ThemeProvider>
  )
}
