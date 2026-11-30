export type ChordQuality = 'major' | 'minor' | 'diminished' | 'dominant7' | 'major7' | 'minor7'

export const chordQualities: Record<ChordQuality, { suffix: string; intervals: number[] }> = {
  major: { suffix: '', intervals: [0, 4, 7] },
  minor: { suffix: 'm', intervals: [0, 3, 7] },
  diminished: { suffix: 'dim', intervals: [0, 3, 6] },
  dominant7: { suffix: '7', intervals: [0, 4, 7, 10] },
  major7: { suffix: 'maj7', intervals: [0, 4, 7, 11] },
  minor7: { suffix: 'm7', intervals: [0, 3, 7, 10] },
}

const degrees: Record<string, { root: number; quality: ChordQuality }> = {
  I: { root: 0, quality: 'major' }, ii: { root: 2, quality: 'minor' },
  iii: { root: 4, quality: 'minor' }, IV: { root: 5, quality: 'major' },
  V: { root: 7, quality: 'major' }, vi: { root: 9, quality: 'minor' },
  'vii°': { root: 11, quality: 'diminished' },
  i: { root: 0, quality: 'minor' }, '♭III': { root: 3, quality: 'major' },
  iv: { root: 5, quality: 'minor' }, v: { root: 7, quality: 'minor' },
  '♭VI': { root: 8, quality: 'major' }, '♭VII': { root: 10, quality: 'major' },
  I7: { root: 0, quality: 'dominant7' }, IV7: { root: 5, quality: 'dominant7' },
  V7: { root: 7, quality: 'dominant7' },
  Imaj7: { root: 0, quality: 'major7' }, iim7: { root: 2, quality: 'minor7' },
}

export const chordPatterns = [
  { id: 'pop', name: 'Pop / four chords', mode: 'major', degrees: ['I', 'V', 'vi', 'IV'] },
  { id: 'sensitive', name: 'Minor-first pop', mode: 'major', degrees: ['vi', 'IV', 'I', 'V'] },
  { id: 'fifties', name: 'Doo-wop / 1950s', mode: 'major', degrees: ['I', 'vi', 'IV', 'V'] },
  { id: 'turnaround', name: 'Classic turnaround', mode: 'major', degrees: ['I', 'vi', 'ii', 'V'] },
  { id: 'folk', name: 'Folk / three chords', mode: 'major', degrees: ['I', 'IV', 'V', 'I'] },
  { id: 'plagal', name: 'Plagal pop', mode: 'major', degrees: ['I', 'IV', 'vi', 'V'] },
  { id: 'canon', name: 'Canon sequence', mode: 'major', degrees: ['I', 'V', 'vi', 'iii', 'IV', 'I', 'IV', 'V'] },
  { id: 'jazz', name: 'Jazz / ii–V–I', mode: 'major', degrees: ['iim7', 'V7', 'Imaj7', 'Imaj7'] },
  { id: 'minor-pop', name: 'Minor pop', mode: 'minor', degrees: ['i', '♭VI', '♭III', '♭VII'] },
  { id: 'andalusian', name: 'Andalusian cadence', mode: 'minor', degrees: ['i', '♭VII', '♭VI', 'V'] },
  { id: 'minor-cadence', name: 'Minor / i–iv–V', mode: 'minor', degrees: ['i', 'iv', 'V', 'i'] },
  { id: 'minor-natural', name: 'Natural minor', mode: 'minor', degrees: ['i', 'iv', 'v', 'i'] },
  { id: 'blues', name: '12-bar blues', mode: 'major', degrees: ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'] },
].map(pattern => ({ ...pattern, chords: pattern.degrees.map(degree => ({ degree, ...degrees[degree] })) }))
