import { useState } from 'react'
import { BookOpen, Disc3, ListMusic, Play } from 'lucide-react'
import { musicTracks } from '../../data/site'
import { useMusic } from './ListeningDesk'
import { RecordShelf } from './RecordShelf'
import { Reveal } from './motion'

export function MusicSection() {
  const { listen, openSongbook } = useMusic()
  const [view, setView] = useState<'shelf' | 'list'>('shelf')
  const [selectedIndex, setSelectedIndex] = useState(0)

  return (
    <section id="music" className="journal-section">
      <Reveal className="section-heading">
        <div>
          <h2>Original music &amp; liner notes</h2>
          <span className="meta" style={{ display: 'block', textAlign: 'left', maxWidth: 'none', marginTop: '6px' }}>
            THE OTHER SIDE OF THE RECORD · 10 ORIGINALS BY NEBOR
          </span>
        </div>
        <div className="music-view-toggle" role="group" aria-label="Music browsing view">
          <button
            type="button"
            className={view === 'shelf' ? 'is-active' : undefined}
            aria-pressed={view === 'shelf'}
            onClick={() => setView('shelf')}
          >
            <Disc3 size={14} /> Shelf
          </button>
          <button
            type="button"
            className={view === 'list' ? 'is-active' : undefined}
            aria-pressed={view === 'list'}
            onClick={() => setView('list')}
          >
            <ListMusic size={14} /> Index
          </button>
        </div>
      </Reveal>

      {view === 'shelf' ? (
        <Reveal delay={0.05}>
          <RecordShelf selectedIndex={selectedIndex} onSelectIndex={setSelectedIndex} />
        </Reveal>
      ) : (
        <div className="music-layout">
          <Reveal className="music-lead">
            <span className="section-numeral">01</span>
            <h3>Some stories<br />need a melody.</h3>
            <p>A collection of originals released as Nebor / Neighbor. Put a song on, stay a little, and keep reading.</p>
            <button className="ink-button" type="button" onClick={() => listen(musicTracks[0])}>
              <Play size={15} /> Listen to originals
            </button>
            <a className="text-link" href="https://soundcloud.com/neighbor03" target="_blank" rel="noreferrer">
              The complete SoundCloud archive ↗
            </a>
            <p className="margin-note">The listening desk stays with you as you browse.</p>
          </Reveal>
          <Reveal delay={0.1} className="track-list">
            <div className="track-header meta">
              <span>ORIGINAL COMPOSITION</span>
              <span>RELEASE</span>
              <span>SONGBOOK</span>
            </div>
            {musicTracks.map((track, index) => (
              <div className="track-row" key={track.href}>
                <button
                  className="track-play"
                  type="button"
                  onClick={() => listen(track)}
                  aria-label={`Listen to ${track.title}`}
                >
                  <span className="track-number">{String(index + 1).padStart(2, '0')}</span>
                  <Play size={14} />
                  <strong>{track.title}</strong>
                </button>
                <span className="track-year">{track.released.slice(-4)}</span>
                <button
                  className="songbook-button"
                  type="button"
                  aria-label={`Open songbook for ${track.title}`}
                  onClick={() => openSongbook(track)}
                >
                  <BookOpen size={16} />
                  <span>Notes</span>
                </button>
              </div>
            ))}
          </Reveal>
        </div>
      )}
    </section>
  )
}
