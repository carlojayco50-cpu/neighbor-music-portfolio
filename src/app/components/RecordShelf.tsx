import { useState, type CSSProperties } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { musicTracks, songStory } from '../../data/site'
import { useMusic, type Track } from './ListeningDesk'

type Motif = 'wave' | 'rings' | 'moon' | 'ocean' | 'sun' | 'dots' | 'stripes' | 'orbit' | 'split' | 'bars'

interface SleeveMeta {
  color: string
  dark: boolean
  height: number
  lean: number
  motif: Motif
}

// Curated vintage risograph/broadsheet palette harmonized with Nebor's parchment & ink tokens.
const SLEEVE_META: SleeveMeta[] = [
  { color: '#262421', dark: true,  height: 124, lean: -0.6, motif: 'wave' },    // iiaaieaaa
  { color: '#8f3f38', dark: true,  height: 118, lean:  0.5, motif: 'rings' },   // Hurt
  { color: '#2f3d56', dark: true,  height: 122, lean: -0.4, motif: 'moon' },    // Kasi (re-record)
  { color: '#d4ab38', dark: false, height: 116, lean:  0.7, motif: 'ocean' },   // Yellow Shell
  { color: '#b86b66', dark: true,  height: 125, lean: -0.5, motif: 'sun' },     // Forever
  { color: '#4a5d47', dark: true,  height: 114, lean:  0.6, motif: 'dots' },    // Stuck
  { color: '#c66a35', dark: true,  height: 120, lean: -0.7, motif: 'stripes' }, // Colors
  { color: '#566b7d', dark: true,  height: 117, lean:  0.4, motif: 'orbit' },   // Dream Of Mine
  { color: '#4a3240', dark: true,  height: 123, lean: -0.3, motif: 'split' },   // Impossible
  { color: '#cbb987', dark: false, height: 115, lean:  0.5, motif: 'bars' },    // This Time
]

function SleeveMotif({ motif }: { motif: Motif }) {
  switch (motif) {
    case 'rings':
      return (
        <svg className="sleeve-motif" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="96" r="62" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.28" />
          <circle cx="100" cy="96" r="44" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.34" />
          <circle cx="100" cy="96" r="26" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.4" />
          <circle cx="100" cy="96" r="8" fill="currentColor" opacity="0.32" />
        </svg>
      )
    case 'ocean':
      return (
        <svg className="sleeve-motif" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="132" cy="64" r="22" fill="currentColor" opacity="0.22" />
          <path d="M18 106 Q55 92 92 106 T182 106" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.36" />
          <path d="M18 122 Q55 108 92 122 T182 122" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.28" />
          <path d="M18 138 Q55 124 92 138 T182 138" fill="none" stroke="currentColor" strokeWidth="1.3" opacity="0.22" />
        </svg>
      )
    case 'moon':
      return (
        <svg className="sleeve-motif" viewBox="0 0 200 200" aria-hidden="true">
          <path d="M114 48 A36 36 0 1 0 144 108 A28 28 0 1 1 114 48 Z" fill="currentColor" opacity="0.3" />
          <line x1="22" y1="132" x2="178" y2="132" stroke="currentColor" strokeWidth="1.2" opacity="0.32" />
        </svg>
      )
    case 'sun':
      return (
        <svg className="sleeve-motif" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="108" r="36" fill="currentColor" opacity="0.26" />
          <rect x="20" y="108" width="160" height="36" fill="currentColor" opacity="0.14" />
          <line x1="20" y1="108" x2="180" y2="108" stroke="currentColor" strokeWidth="1.5" opacity="0.38" />
        </svg>
      )
    case 'dots':
      return (
        <svg className="sleeve-motif" viewBox="0 0 200 200" aria-hidden="true">
          {[48, 74, 100, 126, 152].map((x, ix) =>
            [56, 82, 108, 134].map((y, iy) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r={2 + ((ix + iy) % 3) * 1.8}
                fill="currentColor"
                opacity={0.18 + ((ix * 2 + iy) % 4) * 0.07}
              />
            ))
          )}
        </svg>
      )
    case 'stripes':
      return (
        <svg className="sleeve-motif" viewBox="0 0 200 200" aria-hidden="true">
          {[-40, -14, 12, 38, 64, 90].map((offset, i) => (
            <line
              key={offset}
              x1={offset}
              y1="168"
              x2={offset + 120}
              y2="34"
              stroke="currentColor"
              strokeWidth={i % 2 === 0 ? '9' : '4'}
              opacity={0.14 + (i % 3) * 0.07}
            />
          ))}
        </svg>
      )
    case 'orbit':
      return (
        <svg className="sleeve-motif" viewBox="0 0 200 200" aria-hidden="true">
          <ellipse cx="100" cy="96" rx="68" ry="26" transform="rotate(-18 100 96)" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.34" />
          <ellipse cx="100" cy="96" rx="46" ry="18" transform="rotate(14 100 96)" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.26" />
          <circle cx="144" cy="76" r="5" fill="currentColor" opacity="0.45" />
        </svg>
      )
    case 'split':
      return (
        <svg className="sleeve-motif" viewBox="0 0 200 200" aria-hidden="true">
          <rect x="24" y="48" width="68" height="86" fill="currentColor" opacity="0.16" />
          <rect x="108" y="48" width="68" height="86" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.32" />
          <line x1="100" y1="40" x2="100" y2="142" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.35" />
        </svg>
      )
    case 'bars':
      return (
        <svg className="sleeve-motif" viewBox="0 0 200 200" aria-hidden="true">
          {[32, 54, 42, 74, 88, 62, 48, 70, 38].map((h, i) => (
            <rect
              key={i}
              x={36 + i * 15}
              y={136 - h}
              width="7"
              height={h}
              rx="3.5"
              fill="currentColor"
              opacity={0.22 + (i % 3) * 0.08}
            />
          ))}
        </svg>
      )
    case 'wave':
    default:
      return (
        <svg className="sleeve-motif" viewBox="0 0 200 200" aria-hidden="true">
          <path d="M16 96 C44 48, 68 144, 100 96 C132 48, 156 144, 184 96" fill="none" stroke="currentColor" strokeWidth="2.4" opacity="0.36" />
          <path d="M16 112 C44 68, 68 156, 100 112 C132 68, 156 156, 184 112" fill="none" stroke="currentColor" strokeWidth="1.3" opacity="0.22" />
        </svg>
      )
  }
}

export function RecordShelf({
  selectedIndex,
  onSelectIndex,
}: {
  selectedIndex: number
  onSelectIndex: (index: number) => void
}) {
  const { track: playingTrack, playing, listen, openSongbook } = useMusic()
  const [syncedHref, setSyncedHref] = useState<string | null>(playingTrack?.href ?? null)

  // Keep shelf selection synced when user switches tracks from the persistent ListeningDesk.
  if (playingTrack && playingTrack.href !== syncedHref) {
    setSyncedHref(playingTrack.href)
    const idx = musicTracks.findIndex(item => item.href === playingTrack.href)
    if (idx >= 0) onSelectIndex(idx)
  }

  const selected: Track = musicTracks[selectedIndex] ?? musicTracks[0]
  const meta = SLEEVE_META[selectedIndex] ?? SLEEVE_META[0]
  const isThisPlaying = playing && playingTrack?.href === selected.href
  const story = songStory(selected.title)

  function pullRecord(index: number) {
    const nextIdx = (index + musicTracks.length) % musicTracks.length
    const nextTrack = musicTracks[nextIdx]
    onSelectIndex(nextIdx)
    if (playing) {
      setSyncedHref(nextTrack.href)
      listen(nextTrack)
    }
  }

  function toggleSelectedPlayback() {
    setSyncedHref(selected.href)
    listen(selected)
  }

  return (
    <div className="record-shelf-block">
      <div className="record-wall-layout">
        {/* Left: Pulled Sleeve + Sliding Vinyl + Ink Tonearm */}
        <div className="record-stage" aria-label={`Turntable display for ${selected.title}`}>
          <div className="record-turntable">
            {/* Vinyl disc sliding out from behind sleeve */}
            <button
              type="button"
              className={`vinyl-disc${isThisPlaying ? ' is-spinning' : ''}`}
              aria-label={isThisPlaying ? `Pause ${selected.title}` : `Play ${selected.title}`}
              onClick={toggleSelectedPlayback}
            >
              <span className="vinyl-grooves" aria-hidden="true" />
              <span className="vinyl-sheen" aria-hidden="true" />
              <span
                className="vinyl-label"
                style={{ '--label-bg': meta.color, '--label-fg': meta.dark ? '#f6f3ec' : '#1c1b18' } as CSSProperties}
                aria-hidden="true"
              >
                <span className="vinyl-label-brand">NEBOR</span>
                <span className="vinyl-spindle" />
              </span>
            </button>

            {/* Unfolded risograph sleeve */}
            <div
              key={selected.href}
              className={`vinyl-sleeve${meta.dark ? ' is-dark' : ' is-light'}`}
              style={{ '--sleeve-bg': meta.color } as CSSProperties}
              onClick={() => openSongbook(selected)}
              role="button"
              tabIndex={0}
              aria-label={`Open songbook for ${selected.title}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openSongbook(selected)
                }
              }}
            >
              <div className="sleeve-top">
                <span>NEBOR</span>
                <span>{selected.released.slice(-4)}</span>
              </div>
              <SleeveMotif motif={meta.motif} />
              <div className="sleeve-bottom">
                <span className="sleeve-catalog">NO. {String(selectedIndex + 1).padStart(2, '0')}</span>
                <strong>{selected.title}</strong>
              </div>
            </div>

            {/* Minimal ink tonearm */}
            <div className={`vinyl-tonearm${isThisPlaying ? ' is-engaged' : ''}`} aria-hidden="true">
              <span className="tonearm-pivot" />
              <span className="tonearm-rod">
                <span className="tonearm-headshell" />
              </span>
            </div>
          </div>
        </div>

        {/* Right: Editorial Track Info & Controls */}
        <div className="record-details">
          <div className="record-meta-bar">
            <span className="meta">
              SIDE A · NO. {String(selectedIndex + 1).padStart(2, '0')} · {selected.released.toUpperCase()}
            </span>
            {isThisPlaying && (
              <span className="record-eq" aria-label="Playing">
                <i /><i /><i /><i />
              </span>
            )}
          </div>

          <h3 className="record-title" aria-live="polite">{selected.title}</h3>

          <p className="record-excerpt">
            {story ? story[0] : 'An original acoustic composition released as Nebor / Neighbor.'}
          </p>

          <div className="record-actions">
            <button type="button" className="ink-button" onClick={toggleSelectedPlayback}>
              {isThisPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
              <span>{isThisPlaying ? 'Pause record' : 'Play record'}</span>
            </button>
            <button type="button" className="record-secondary-btn" onClick={() => openSongbook(selected)}>
              <BookOpen size={15} />
              <span>Notes &amp; lyrics</span>
            </button>
            <a className="record-ext-link" href={selected.href} target="_blank" rel="noreferrer">
              SoundCloud ↗
            </a>
          </div>

          <div className="record-stepper">
            <button type="button" aria-label="Previous record on shelf" onClick={() => pullRecord(selectedIndex - 1)}>
              <ChevronLeft size={16} /> Prev
            </button>
            <span className="meta">
              {String(selectedIndex + 1).padStart(2, '0')} / {String(musicTracks.length).padStart(2, '0')}
            </span>
            <button type="button" aria-label="Next record on shelf" onClick={() => pullRecord(selectedIndex + 1)}>
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Tactile Shelf of 10 Nebor Vinyl Spines */}
      <div className="vinyl-shelf-wrap">
        <p className="meta vinyl-shelf-hint">PULL A RECORD FROM THE SHELF — CLICK ANY SPINE</p>
        <div
          className="vinyl-shelf"
          role="group"
          aria-label="Nebor original vinyl record shelf"
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') { e.preventDefault(); pullRecord(selectedIndex - 1) }
            if (e.key === 'ArrowRight') { e.preventDefault(); pullRecord(selectedIndex + 1) }
          }}
        >
          {musicTracks.map((track, idx) => {
            const spine = SLEEVE_META[idx] ?? SLEEVE_META[0]
            const isPulled = idx === selectedIndex
            const isSpinning = playing && playingTrack?.href === track.href
            return (
              <button
                key={track.href}
                type="button"
                className={`vinyl-spine${spine.dark ? ' is-dark' : ' is-light'}${isPulled ? ' is-pulled' : ''}${isSpinning ? ' is-playing' : ''}`}
                style={{
                  '--spine-bg': spine.color,
                  '--spine-h': `${spine.height}px`,
                  '--spine-lean': `${spine.lean}deg`,
                } as CSSProperties}
                aria-pressed={isPulled}
                aria-label={`${track.title} by Nebor (${track.released.slice(-4)})`}
                onClick={() => pullRecord(idx)}
              >
                <span className="spine-tooltip" aria-hidden="true">
                  <b>{track.title}</b>
                  <span>{track.released.slice(-4)}</span>
                </span>
                <span className="spine-text">
                  <span className="spine-title">{track.title}</span>
                  <span className="spine-year">{track.released.slice(-4)}</span>
                </span>
                <span className="spine-glyph" aria-hidden="true" />
              </button>
            )
          })}
        </div>
        <div className="vinyl-ledge" aria-hidden="true" />
      </div>
    </div>
  )
}
