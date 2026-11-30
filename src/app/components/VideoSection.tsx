import { useRef, useState } from 'react'
import { Film, LayoutGrid, Play } from 'lucide-react'
import { videoChannels, youtubeVideos } from '../../data/videos'
import { songStory } from '../../data/site'
import { TikTokProfile } from './TikTokProfile'
import { VhsArchive } from './VhsArchive'
import { useMusic } from './ListeningDesk'
import { Reveal } from './motion'

export function VideoSection() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [view, setView] = useState<'vhs' | 'theater'>('vhs')
  const [playing, setPlaying] = useState(false)
  const screen = useRef<HTMLDivElement>(null)
  const music = useMusic()

  const selected = youtubeVideos[selectedIndex] ?? youtubeVideos[0]

  function pauseMusic() {
    if (music.playing && music.track) music.listen(music.track)
  }

  function watch(index: number) {
    pauseMusic()
    setSelectedIndex(index)
    setPlaying(true)
    screen.current?.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return (
    <article className="video-page" style={{ paddingTop: '20px' }}>
      <Reveal as="header" className="video-page-heading">
        <h1>Watch Nebor.</h1>
        <p>Original music on YouTube. Short videos on TikTok. A little more of the person behind the songs.</p>
      </Reveal>
      <Reveal as="nav" delay={0.05} className="video-platforms" aria-label="Video platforms">
        <a href="#youtube" className="platform-card">
          <span className="platform-icon platform-youtube" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28">
              <path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
            </svg>
          </span>
          <span className="platform-copy">
            <b>YouTube <small>@Neighbor03</small></b>
            <span>Watch the video collection ↗</span>
          </span>
        </a>
        <a href="#tiktok" className="platform-card">
          <span className="platform-icon platform-tiktok" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26">
              <path fill="currentColor" d="M19.6 6.7a5 5 0 0 1-3.9-4.4V2h-3.6v13.3a2.9 2.9 0 1 1-2-2.8V8.8a6.5 6.5 0 1 0 5.6 6.5V9a8.6 8.6 0 0 0 4.9 1.5V6.9c-.4 0-.7 0-1-.2Z" />
            </svg>
          </span>
          <span className="platform-copy">
            <b>TikTok <small>@neborkun</small></b>
            <span>Short videos &amp; studio clips ↗</span>
          </span>
        </a>
      </Reveal>

      <section id="youtube" className="video-channel-section" aria-labelledby="youtube-heading">
        <Reveal className="section-heading">
          <div>
            <h2 id="youtube-heading">The YouTube collection</h2>
            <span className="meta" style={{ display: 'block', textAlign: 'left', maxWidth: 'none', marginTop: '6px' }}>
              {view === 'vhs' ? 'CURVED VHS ARCHIVE' : 'SCREENING THEATER'} · 8 ORIGINAL TAPES ·{' '}
              <a href={videoChannels.youtube.url} target="_blank" rel="noreferrer">
                @NEIGHBOR03 ↗
              </a>
            </span>
          </div>
          <div className="music-view-toggle" role="group" aria-label="Video archive view">
            <button
              type="button"
              className={view === 'vhs' ? 'is-active' : undefined}
              aria-pressed={view === 'vhs'}
              onClick={() => { setPlaying(false); setView('vhs') }}
            >
              <Film size={14} /> VHS Arc
            </button>
            <button
              type="button"
              className={view === 'theater' ? 'is-active' : undefined}
              aria-pressed={view === 'theater'}
              onClick={() => setView('theater')}
            >
              <LayoutGrid size={14} /> Theater
            </button>
          </div>
        </Reveal>

        {view === 'vhs' ? (
          <Reveal delay={0.05}>
            <VhsArchive initialIndex={selectedIndex} onSelectIndex={setSelectedIndex} />
            <aside className="screening-note vhs-channel-note">
              <div className="screening-note-head">
                <span className="meta">A NOTE FROM THE CHANNEL</span>
                <h3>Some things<br />are better heard.</h3>
              </div>
              <div className="screening-note-body">
                <p>These are original songs released as Nebor / Neighbor. Scrub the curved VHS shelf above, pull a tape into focus, and click its cover to open the ink-bleed screening sheet.</p>
                <div className="screening-note-footer">
                  <a href={`${videoChannels.youtube.url}/videos`} target="_blank" rel="noreferrer">
                    Explore all uploads ↗
                  </a>
                  <div className="screening-signature">Nebor / Neighbor</div>
                </div>
              </div>
            </aside>
          </Reveal>
        ) : (
          <>
            <Reveal className="screening-layout">
              <div className="screening-feature">
                <div className="video-screen" ref={screen}>
                  {playing ? (
                    <iframe
                      key={selected.id}
                      title={`${selected.title} on YouTube`}
                      src={`https://www.youtube-nocookie.com/embed/${selected.id}?autoplay=1&rel=0&playsinline=1`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      className="video-poster"
                      type="button"
                      aria-label={`Watch ${selected.title}`}
                      onClick={() => {
                        pauseMusic()
                        setPlaying(true)
                      }}
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${selected.id}/hqdefault.jpg`}
                        alt={`${selected.title} video thumbnail`}
                        width="480"
                        height="360"
                        fetchPriority="high"
                      />
                      <span className="video-play">
                        <Play size={28} fill="currentColor" /> <span>Watch the video</span>
                      </span>
                    </button>
                  )}
                </div>
                <div className="screening-caption">
                  <div>
                    <span className="meta">{playing ? 'ON SCREEN' : 'FEATURED VIDEO'}</span>
                    <h3 aria-live="polite">{selected.title}</h3>
                  </div>
                  <span className="video-duration">{selected.duration}</span>
                </div>
                <a
                  className="watch-direct"
                  href={`https://www.youtube.com/watch?v=${selected.id}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Watch on YouTube ↗
                </a>
                <aside className="screening-note">
                  <div className="screening-note-head">
                    <span className="meta">A NOTE FROM THE CHANNEL</span>
                    <h3>Some things<br />are better heard.</h3>
                  </div>
                  <div className="screening-note-body">
                    <p>These are original songs released as Nebor / Neighbor. Pick a video below, take a seat, and let the song play.</p>
                    <p>For more from the archive, visit the channel.</p>
                    <div className="screening-note-footer">
                      <a href={`${videoChannels.youtube.url}/videos`} target="_blank" rel="noreferrer">
                        Explore all uploads ↗
                      </a>
                      <div className="screening-signature">Nebor / Neighbor</div>
                    </div>
                  </div>
                </aside>
              </div>
              <div className="screening-side">
                <div className="video-story" aria-live="polite">
                  <span className="meta">BEHIND THE SONG</span>
                  <h4>{selected.title.split('//')[0].trim()}</h4>
                  {songStory(selected.title) ? (
                    songStory(selected.title)!.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))
                  ) : (
                    <p>An original release from the Nebor / Neighbor YouTube archive. Take a seat, press play, and let the song speak for itself.</p>
                  )}
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="video-archive-heading">
              <h3>Choose a song</h3>
              <span className="meta">FROM THE CHANNEL ARCHIVE</span>
            </Reveal>
            <div className="video-archive">
              {youtubeVideos.map((video, i) => (
                <Reveal as="div" delay={i * 0.04} key={video.id}>
                  <button
                    type="button"
                    className={`video-entry${selected.id === video.id ? ' is-selected' : ''}`}
                    aria-pressed={selected.id === video.id}
                    aria-label={`Watch ${video.title}`}
                    onClick={() => watch(i)}
                  >
                    <span className="video-entry-art">
                      <img
                        src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                        alt=""
                        width="480"
                        height="360"
                        loading="lazy"
                      />
                      <span>{video.duration}</span>
                    </span>
                    <span className="video-entry-title">
                      {video.title}
                      <Play size={15} />
                    </span>
                    <span className="video-entry-action">
                      {selected.id === video.id ? 'Selected video' : 'Watch here'}
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          </>
        )}
      </section>

      <section id="tiktok" className="video-channel-section tiktok-section" aria-labelledby="tiktok-heading">
        <Reveal className="section-heading">
          <h2 id="tiktok-heading">A shorter kind of story.</h2>
          <span className="meta">TIKTOK / @NEBORKUN</span>
        </Reveal>
        <div className="tiktok-layout">
          <Reveal className="tiktok-intro">
            <h3>Find me<br />between songs.</h3>
            <p>Follow Neighbor on TikTok for short videos from the other side of the recording.</p>
            <a href={videoChannels.tiktok.url} target="_blank" rel="noreferrer">
              Visit @neborkun ↗
            </a>
            <p className="video-platform-note">
              Choose a clip to watch it here. The enlarged player keeps you on this page.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <TikTokProfile
              onPlay={() => {
                pauseMusic()
                setPlaying(false)
              }}
            />
          </Reveal>
        </div>
      </section>
    </article>
  )
}
