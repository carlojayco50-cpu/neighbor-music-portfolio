import { useEffect, useRef, useState } from 'react'
import { Minus, Plus, RotateCcw, Volume2 } from 'lucide-react'
import { chordPatterns, chordQualities } from '../../data/chord-patterns'
import { Picker } from './Picker'

const notes = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
export function ChordLab() {
  const [patternId, setPatternId] = useState(chordPatterns[0].id)
  const pattern = chordPatterns.find(pattern => pattern.id === patternId) ?? chordPatterns[0]
  const chords = pattern.chords
  const [shift, setShift] = useState(0)
  const [sounding, setSounding] = useState(false)
  const [error, setError] = useState('')
  const audio = useRef<AudioContext | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); void audio.current?.close() }, [])

  async function preview() {
    setError('')
    try {
      if (audio.current) await audio.current.close()
      const context = new AudioContext()
      audio.current = context
      await context.resume()
      chords.forEach((chord, i) => {
        const root = 48 + chord.root + shift
        chordQualities[chord.quality].intervals.forEach((interval, n) => {
          const oscillator = context.createOscillator()
          const gain = context.createGain()
          const start = context.currentTime + i * 0.85 + n * 0.045
          oscillator.type = 'triangle'
          oscillator.frequency.value = 440 * 2 ** ((root + interval - 69) / 12)
          gain.gain.setValueAtTime(0, start)
          gain.gain.linearRampToValueAtTime(0.055, start + 0.025)
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.8)
          oscillator.connect(gain).connect(context.destination)
          oscillator.start(start); oscillator.stop(start + 0.85)
        })
      })
      setSounding(true)
      timer.current = setTimeout(() => { setSounding(false); void context.close(); if (audio.current === context) audio.current = null }, (chords.length * 0.85 + 0.2) * 1000)
    } catch { setSounding(false); setError('Audio could not start. The transposed chords are still shown below.') }
  }

  return <div className="chord-lab">
    <div className="lab-toolbar"><span className="meta">TRANSPOSITION DESK</span><span className="meta">BROWSER EXPERIMENT · 01</span></div>
    <div className="lab-key"><span>Find a key that feels like you.</span><strong aria-live="polite">{notes[(shift + 12) % 12]} <small>{pattern.mode}</small></strong></div>
    <div className="lab-pattern"><label htmlFor="chord-pattern">Chord pattern</label><Picker id="chord-pattern" label="Chord pattern" value={patternId} disabled={sounding} onChange={setPatternId} options={chordPatterns.map(option => ({ value: option.id, label: option.name, note: option.degrees.join('–') }))} /><span>{chordPatterns.length} patterns · Each position is one bar.</span></div>
    <div className="chord-progression" aria-live="polite" aria-label={`${pattern.name} in ${notes[(shift + 12) % 12]} ${pattern.mode}`}>{chords.map((chord, index) => <div key={`${pattern.id}-${index}`}><small>{chord.degree}</small><strong>{notes[(chord.root + shift + 12) % 12]}<span>{chordQualities[chord.quality].suffix}</span></strong></div>)}</div>
    <div className="lab-controls"><button type="button" aria-label="Transpose down one semitone" disabled={sounding || shift <= -6} onClick={() => setShift(shift - 1)}><Minus size={16} /></button><output>{shift > 0 ? '+' : ''}{shift} semitones</output><button type="button" aria-label="Transpose up one semitone" disabled={sounding || shift >= 6} onClick={() => setShift(shift + 1)}><Plus size={16} /></button><button type="button" aria-label="Reset transposition" disabled={sounding} onClick={() => setShift(0)}><RotateCcw size={16} /></button><button type="button" className="hear-chords" onClick={preview} disabled={sounding}><Volume2 size={16} />{sounding ? 'Playing…' : 'Hear the chords'}</button></div>
    <p className="lab-note">{pattern.degrees.join('–')} · Illustrative progression with synthesized audio. An experiment in code and harmony, independent of the original recordings.</p>
    {error && <p role="alert">{error}</p>}
  </div>
}
