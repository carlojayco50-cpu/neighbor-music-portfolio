import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Disc3, Headphones, Maximize2, Minimize2, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react'
import { musicTracks, songStory } from '../../data/site'
import { songLyrics } from '../../data/lyrics'
import { Picker } from './Picker'

export type Track = (typeof musicTracks)[number]
type Progress = { currentPosition: number; relativePosition?: number }
const MIN_KEY = 'nebor-player-min'
const BAR_COUNT = 56
function waveformBars(seed: string) {
  let state = [...seed].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7) || 1
  return Array.from({ length: BAR_COUNT }, (_, index) => {
    state = (state * 1664525 + 1013904223) >>> 0
    const envelope = 0.55 + 0.45 * Math.sin((index / BAR_COUNT) * Math.PI)
    return Math.round((0.25 + 0.75 * (state / 4294967296)) * envelope * 100)
  })
}
function clock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}
type Widget = {
  toggle: () => void; play: () => void; seekTo: (ms: number) => void
  bind: (event: string, callback: (data: Progress) => void) => void; unbind: (event: string) => void
}
type WidgetFactory = ((iframe: HTMLIFrameElement) => Widget) & { Events: { READY: string; PLAY: string; PAUSE: string; FINISH: string; PLAY_PROGRESS: string } }
declare global { interface Window { SC?: { Widget: WidgetFactory } } }
let widgetScript: Promise<void> | null = null
function loadWidget() {
  if (window.SC) return Promise.resolve()
  if (!widgetScript) widgetScript = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://w.soundcloud.com/player/api.js'
    script.onload = () => resolve()
    script.onerror = () => { widgetScript = null; script.remove(); reject(new Error('SoundCloud controls unavailable')) }
    document.head.appendChild(script)
  })
  return widgetScript
}

const STORAGE_KEY = 'nebor-player-v1'
type Saved = { href: string; position: number; playing: boolean }
function readSaved(): Saved | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Saved | null
    return saved && musicTracks.some(track => track.href === saved.href) ? saved : null
  } catch { return null }
}
function writeSaved(patch: Partial<Saved> & { href: string }) {
  try {
    const current = readSaved()
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ position: 0, playing: false, ...(current?.href === patch.href ? current : {}), ...patch }))
  } catch { /* Storage can be unavailable; playback still works for this visit. */ }
}

type MusicValue = {
  track: Track | null; playing: boolean; setPlaying: (playing: boolean) => void; listen: (track: Track) => void
  registerToggle: (toggle: (() => void) | null) => void
  songbook: Track | null; openSongbook: (track: Track) => void; closeSongbook: () => void
  playIntent: number
}
const MusicContext = createContext<MusicValue>({ track: null, playing: false, setPlaying: () => {}, listen: () => {}, registerToggle: () => {}, songbook: null, openSongbook: () => {}, closeSongbook: () => {}, playIntent: 0 })

export function MusicProvider({ children }: { children: ReactNode }) {
  const [track, setTrack] = useState<Track | null>(() => { const saved = readSaved(); return saved ? musicTracks.find(item => item.href === saved.href) ?? null : null })
  const [playing, setPlaying] = useState(false)
  const [playIntent, setPlayIntent] = useState(0)
  const [songbook, setSongbook] = useState<Track | null>(null)
  const toggle = useRef<(() => void) | null>(null)
  const registerToggle = useCallback((control: (() => void) | null) => { toggle.current = control }, [])
  const openSongbook = useCallback((next: Track) => setSongbook(next), [])
  const closeSongbook = useCallback(() => setSongbook(null), [])
  function listen(next: Track) {
    if (track?.href === next.href && toggle.current) {
      toggle.current()
    } else {
      setPlaying(false)
      setPlayIntent(n => n + 1)
      setTrack({ ...next })
    }
  }
  return <MusicContext.Provider value={{ track, playing, setPlaying, listen, registerToggle, songbook, openSongbook, closeSongbook, playIntent }}>{children}</MusicContext.Provider>
}

export const useMusic = () => useContext(MusicContext)

/**
 * One persistent dialog hosts the SoundCloud iframe. Bottom-right it is the listening desk (non-modal);
 * opening a song's notes turns the same dialog into the centered songbook (modal). The iframe never
 * moves in the tree, so playback continues across modes, route changes and, via saved position, reloads.
 */
export function ListeningDesk() {
  const { track, listen, setPlaying, registerToggle, songbook, openSongbook, closeSongbook, playIntent } = useMusic()
  const [closed, setClosed] = useState(false)
  const [previous, setPrevious] = useState<Track | null>(track)
  const dialog = useRef<HTMLDialogElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const releasePlayer = useRef<(() => void) | null>(null)
  const switching = useRef(false)
  const [savedState] = useState(() => readSaved())
  const resume = useRef<Saved | null>(savedState)
  const controls = useRef<{ toggle: () => void; seekTo: (ms: number) => void } | null>(null)
  const [minimized, setMinimized] = useState(() => { try { return localStorage.getItem(MIN_KEY) === '1' } catch { return false } })
  const [time, setTime] = useState({ position: 0, duration: 0 })
  const { playing } = useMusic()
  const bars = useMemo(() => waveformBars(track?.title ?? ''), [track?.title])
  useEffect(() => { try { localStorage.setItem(MIN_KEY, minimized ? '1' : '0') } catch { /* optional */ } }, [minimized])
  if (track !== previous) { setPrevious(track); setClosed(false); setTime({ position: 0, duration: 0 }) }
  const playerOn = !!track && !closed
  const visible = playerOn || !!songbook

  useEffect(() => {
    if (!songbook) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [songbook])

  useEffect(() => {
    dialog.current?.querySelectorAll('.songbook-page, .songbook-story, .songbook-lyrics-text').forEach(element => element.scrollTo({ top: 0 }))
  }, [songbook?.href])

  useEffect(() => {
    if (!track || closed) return
    let active = true
    let widget: Widget | undefined
    let events: string[] = []
    let lastSaved = 0
    const iframe = frame.current
    const dispose = () => {
      active = false
      registerToggle(null)
      controls.current = null
      // SoundCloud unbind posts to the iframe, which React may already have removed.
      if (iframe?.contentWindow) events.forEach(event => widget?.unbind(event))
      events = []
    }
    releasePlayer.current = dispose
    void loadWidget().then(() => {
      if (!active || !iframe?.contentWindow || !window.SC) return
      widget = window.SC.Widget(iframe)
      const event = window.SC.Widget.Events
      events = [event.READY, event.PLAY, event.PAUSE, event.FINISH, event.PLAY_PROGRESS]
      const saved = resume.current?.href === track.href ? resume.current : null
      // Keep trying to seek until playback really reports the saved position (the widget may not be ready yet).
      let confirmed = !saved || saved.position <= 1000
      const restore = () => { if (!confirmed && saved) widget?.seekTo(saved.position) }
      widget.bind(event.READY, () => {
        restore()
        if (playIntent > 0) widget?.play()
      })
      widget.bind(event.PLAY, () => { if (active) { restore(); setPlaying(true); if (confirmed) writeSaved({ href: track.href, playing: true }) } })
      restore()
      widget.bind(event.PAUSE, () => { if (active) { setPlaying(false); writeSaved({ href: track.href, playing: false }) } })
      widget.bind(event.FINISH, () => { if (active) { setPlaying(false); writeSaved({ href: track.href, playing: false, position: 0 }) } })
      widget.bind(event.PLAY_PROGRESS, data => {
        if (!active) return
        const relative = data.relativePosition ?? 0
        setTime({ position: data.currentPosition, duration: relative > 0.002 ? data.currentPosition / relative : 0 })
        if (!confirmed && saved) {
          if (data.currentPosition >= saved.position - 2000) { confirmed = true; resume.current = null } else { restore(); return }
        }
        const now = Date.now()
        if (now - lastSaved < 1000) return
        lastSaved = now
        writeSaved({ href: track.href, position: data.currentPosition, playing: true })
      })
      registerToggle(() => widget?.toggle())
      controls.current = { toggle: () => widget?.toggle(), seekTo: ms => widget?.seekTo(ms) }
    }).catch(() => { /* The embedded player and direct link remain usable without the optional API. */ })
    return () => {
      dispose()
      if (releasePlayer.current === dispose) releasePlayer.current = null
    }
  }, [track, closed, playIntent, registerToggle, setPlaying])

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (songbook) {
      if (!element.matches(':modal')) {
        if (element.open) { switching.current = true; element.close() }
        element.showModal()
      }
    } else if (!element.open) element.show()
    else if (element.matches(':modal')) { switching.current = true; element.close(); element.show() }
  }, [songbook, visible])

  function onBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (!songbook || event.target !== dialog.current) return
    const rect = dialog.current.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeSongbook()
  }

  if (!visible) return <button type="button" className="listen-tab" onClick={() => { setClosed(false); listen(track ?? musicTracks[0]) }}><Headphones size={17} /> Listening desk <span>Originals by Nebor</span></button>

  function step(direction: number) {
    if (!track) return
    const index = musicTracks.findIndex(item => item.href === track.href)
    const next = musicTracks[(index + direction + musicTracks.length) % musicTracks.length]
    listen(next)
    if (songbook) openSongbook(next)
  }
  const showingSongbookTrack = !!songbook && playerOn && track?.href === songbook.href
  const autoplay = playIntent > 0 || !savedState || savedState.href !== track?.href || savedState.playing
  const story = songbook ? songStory(songbook.title) : undefined
  const lyrics = songbook ? songLyrics(songbook.title) : undefined
  return <dialog
    ref={dialog}
    className={songbook ? 'songbook-dialog is-songbook' : `listening-desk${minimized ? ' is-min' : ''}`}
    aria-label={songbook ? undefined : 'Persistent music player'}
    aria-labelledby={songbook ? 'songbook-title' : undefined}
    onClick={onBackdrop}
    onClose={() => { if (switching.current) { switching.current = false; return } closeSongbook() }}
  >
    <header className="songbook-header songbook-only"><div className="songbook-top"><span className="meta">NEBOR’S SONGBOOK</span><button type="button" aria-label="Close songbook" onClick={closeSongbook}><X size={22} /></button></div>
    <div className="songbook-head"><h2 id="songbook-title">{songbook?.title}</h2><p className="meta">RELEASED {songbook?.released.toUpperCase()}</p></div></header>
    <div className="songbook-page songbook-only">
      <section className="songbook-story"><h3>Behind the song</h3>{story ? story.map(paragraph => <p key={paragraph}>{paragraph}</p>) : <p>The story behind this original hasn’t been published here yet.</p>}</section>
      {lyrics && <section className="songbook-lyrics" aria-label={`${songbook?.title} lyrics`}><h3>Lyrics</h3><div className="songbook-lyrics-text" tabIndex={0}>{lyrics}</div></section>}
    </div>
    {track && <div className="desk-title mini-only"><Disc3 size={22} /><div><span className="meta">ON THE TURNTABLE</span><strong>{track.title}</strong></div><a href={track.href} target="_blank" rel="noreferrer">SoundCloud ↗</a><button type="button" aria-label="Minimize player" onClick={() => setMinimized(true)}><Minimize2 size={17} /></button><button type="button" aria-label="Close player and stop playback" onClick={() => { releasePlayer.current?.(); localStorage.removeItem(STORAGE_KEY); resume.current = null; setClosed(true); setPlaying(false) }}><X size={19} /></button></div>}
    {track && <div className="desk-nav mini-only">
      <button type="button" aria-label="Previous song" onClick={() => step(-1)}><SkipBack size={16} /></button>
      <Picker compact notePosition="leading" label="Choose a song" value={track.href} onChange={href => { const next = musicTracks.find(item => item.href === href); if (next) listen(next) }} options={musicTracks.map((item, index) => ({ value: item.href, label: item.title, note: String(index + 1).padStart(2, '0') }))} />
      <button type="button" aria-label="Next song" onClick={() => step(1)}><SkipForward size={16} /></button>
    </div>}
    {track && (!songbook || showingSongbookTrack) && <div className="desk-min min-only">
      <div className="desk-min-row">
        <button type="button" aria-label="Previous song" onClick={() => step(-1)}><SkipBack size={16} /></button>
        <button type="button" className="desk-min-play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => controls.current?.toggle()}>{playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}</button>
        <button type="button" aria-label="Next song" onClick={() => step(1)}><SkipForward size={16} /></button>
        <div className="desk-min-meta"><strong>{track.title}</strong><span className="desk-min-time" aria-label="Playback position">{clock(time.position)}{time.duration ? ` / ${clock(time.duration)}` : ''}</span></div>
        <button type="button" aria-label="Expand player" onClick={() => { setMinimized(false); if (songbook) closeSongbook() }}><Maximize2 size={16} /></button>
        <button type="button" aria-label="Close player and stop playback" onClick={() => { releasePlayer.current?.(); localStorage.removeItem(STORAGE_KEY); resume.current = null; setClosed(true); setPlaying(false) }}><X size={17} /></button>
      </div>
      <div
        className="desk-wave" role="slider" tabIndex={0} aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(time.duration / 1000)} aria-valuenow={Math.round(time.position / 1000)}
        onClick={event => { if (!time.duration) return; const rect = event.currentTarget.getBoundingClientRect(); controls.current?.seekTo(((event.clientX - rect.left) / rect.width) * time.duration) }}
        onKeyDown={event => { if (!time.duration || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return; event.preventDefault(); controls.current?.seekTo(Math.max(0, Math.min(time.duration, time.position + (event.key === 'ArrowRight' ? 5000 : -5000)))) }}
      >{bars.map((height, index) => <span key={index} className={time.duration && index / BAR_COUNT < time.position / time.duration ? 'on' : undefined} style={{ height: `${height}%` }} />)}</div>
    </div>}
    {playerOn && <iframe ref={frame} className={songbook || minimized ? 'is-hidden' : undefined} key={track.href} title={`Play ${track.title} on SoundCloud`} width="100%" height="166" allow="autoplay" src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(track.href)}&color=%234a463b&auto_play=${autoplay}&show_artwork=false&show_user=false&show_playcount=false&sharing=false`} />}
    {track && <p className="mini-only">Play, pause & seek above. If playback is unavailable, <a href={track.href} target="_blank" rel="noreferrer">listen on SoundCloud</a>.</p>}
    {songbook && !showingSongbookTrack && <button type="button" className="ink-button songbook-only" onClick={() => listen(songbook)}><Play size={16} /> Play original recording</button>}
  </dialog>
}
