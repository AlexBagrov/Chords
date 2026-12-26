import type { Chord } from './chords'
import { normalizeQuality } from './chords'
import type { ChordPosition } from './chordDiagramLookup'

/** Открытые струны, pitch class: E A D G B E. */
const OPEN_PC = [4, 9, 2, 7, 11, 4] as const

const NOTE_TO_PC: Record<string, number> = {
  C: 0,
  'B#': 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  F: 5,
  'E#': 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
  Cb: 11,
}

const MAX_FRET = 15
const MAX_SPAN = 4
const MAX_VARIATIONS = 2

type ToneSpec = {
  allowed: readonly number[]
  required: readonly number[]
  minStrings: number
}

const QUALITY_TONES: Record<string, ToneSpec> = {
  '': { allowed: [0, 4, 7], required: [0, 4], minStrings: 3 },
  maj: { allowed: [0, 4, 7], required: [0, 4], minStrings: 3 },
  M: { allowed: [0, 4, 7], required: [0, 4], minStrings: 3 },
  m: { allowed: [0, 3, 7], required: [0, 3], minStrings: 3 },
  min: { allowed: [0, 3, 7], required: [0, 3], minStrings: 3 },
  '5': { allowed: [0, 7], required: [0, 7], minStrings: 2 },
  '7': { allowed: [0, 4, 7, 10], required: [0, 4, 10], minStrings: 3 },
  maj7: { allowed: [0, 4, 7, 11], required: [0, 4, 11], minStrings: 3 },
  M7: { allowed: [0, 4, 7, 11], required: [0, 4, 11], minStrings: 3 },
  m7: { allowed: [0, 3, 7, 10], required: [0, 3, 10], minStrings: 3 },
  '6': { allowed: [0, 4, 7, 9], required: [0, 4, 9], minStrings: 3 },
  m6: { allowed: [0, 3, 7, 9], required: [0, 3, 9], minStrings: 3 },
  dim: { allowed: [0, 3, 6], required: [0, 3, 6], minStrings: 3 },
  dim7: { allowed: [0, 3, 6, 9], required: [0, 3, 6, 9], minStrings: 3 },
  aug: { allowed: [0, 4, 8], required: [0, 4, 8], minStrings: 3 },
  maug: { allowed: [0, 4, 8], required: [0, 4, 8], minStrings: 3 },
  sus2: { allowed: [0, 2, 7], required: [0, 2, 7], minStrings: 3 },
  sus4: { allowed: [0, 5, 7], required: [0, 5, 7], minStrings: 3 },
  sus: { allowed: [0, 5, 7], required: [0, 5, 7], minStrings: 3 },
  add9: { allowed: [0, 2, 4, 7], required: [0, 2, 4], minStrings: 3 },
  madd9: { allowed: [0, 2, 3, 7], required: [0, 2, 3], minStrings: 3 },
  add11: { allowed: [0, 4, 5, 7], required: [0, 4, 5], minStrings: 3 },
  '7sus4': { allowed: [0, 5, 7, 10], required: [0, 5, 10], minStrings: 3 },
  '7sus': { allowed: [0, 5, 7, 10], required: [0, 5, 10], minStrings: 3 },
  '9': { allowed: [0, 2, 4, 7, 10], required: [0, 2, 4, 10], minStrings: 3 },
  m9: { allowed: [0, 2, 3, 7, 10], required: [0, 2, 3, 10], minStrings: 3 },
  maj9: { allowed: [0, 2, 4, 7, 11], required: [0, 2, 4, 11], minStrings: 3 },
  '7b9': { allowed: [0, 1, 4, 7, 10], required: [0, 1, 4, 10], minStrings: 3 },
  '9#11': {
    allowed: [0, 2, 4, 6, 7, 10],
    required: [0, 2, 4, 6, 10],
    minStrings: 3,
  },
  '11': { allowed: [0, 2, 4, 5, 7, 10], required: [0, 5, 10], minStrings: 3 },
  '13': { allowed: [0, 2, 4, 7, 9, 10], required: [0, 4, 9, 10], minStrings: 3 },
  m7b5: { allowed: [0, 3, 6, 10], required: [0, 3, 6, 10], minStrings: 3 },
  mb5: { allowed: [0, 3, 6, 10], required: [0, 3, 6, 10], minStrings: 3 },
  mmaj7: { allowed: [0, 3, 7, 11], required: [0, 3, 11], minStrings: 3 },
  '7b5': { allowed: [0, 4, 6, 10], required: [0, 4, 6, 10], minStrings: 3 },
  aug7: { allowed: [0, 4, 8, 10], required: [0, 4, 8, 10], minStrings: 3 },
  '7#5': { allowed: [0, 4, 8, 10], required: [0, 4, 8, 10], minStrings: 3 },
}

type Candidate = {
  frets: number[]
  score: number
}

const cache = new Map<string, ChordPosition[] | null>()

function pitchClass(root: string, accidental: '' | '#' | 'b'): number | null {
  const index = NOTE_TO_PC[`${root}${accidental}`]
  return index === undefined ? null : index
}

function chordCacheKey(chord: Chord): string {
  const bass = chord.bass
    ? `/${chord.bass.root}${chord.bass.accidental}`
    : ''
  return `${chord.root}${chord.accidental}${chord.quality}${bass}`
}

function tonesFor(quality: string): ToneSpec | undefined {
  return QUALITY_TONES[normalizeQuality(quality)] ?? QUALITY_TONES[quality]
}

function pcAt(stringIndex: number, fret: number): number {
  return (OPEN_PC[stringIndex] + fret) % 12
}

function fretFitsWindow(fret: number, windowStart: number): boolean {
  if (fret === 0) {
    return true
  }
  if (windowStart === 0) {
    return fret >= 1 && fret <= MAX_SPAN
  }
  return fret >= windowStart && fret <= windowStart + MAX_SPAN
}

function stringFrets(
  stringIndex: number,
  windowStart: number,
  allowed: Set<number>,
): number[] {
  const frets: number[] = [-1]
  if (allowed.has(pcAt(stringIndex, 0))) {
    frets.push(0)
  }
  const from = windowStart === 0 ? 1 : windowStart
  const to = Math.min(MAX_FRET, windowStart === 0 ? MAX_SPAN : windowStart + MAX_SPAN)
  for (let fret = from; fret <= to; fret += 1) {
    if (allowed.has(pcAt(stringIndex, fret))) {
      frets.push(fret)
    }
  }
  return frets
}

function soundingNotes(frets: number[]): { stringIndex: number; fret: number; pc: number }[] {
  const notes: { stringIndex: number; fret: number; pc: number }[] = []
  for (let stringIndex = 0; stringIndex < 6; stringIndex += 1) {
    const fret = frets[stringIndex]
    if (fret < 0) continue
    notes.push({ stringIndex, fret, pc: pcAt(stringIndex, fret) })
  }
  return notes
}

function innerMuteCount(frets: number[]): number {
  let first = -1
  let last = -1
  for (let i = 0; i < 6; i += 1) {
    if (frets[i] >= 0) {
      if (first < 0) first = i
      last = i
    }
  }
  if (first < 0) return 0
  let mutes = 0
  for (let i = first; i <= last; i += 1) {
    if (frets[i] < 0) mutes += 1
  }
  return mutes
}

function distinctFretted(frets: number[]): number[] {
  return [...new Set(frets.filter((fret) => fret > 0))].sort((a, b) => a - b)
}

function evaluateCandidate(
  frets: number[],
  windowStart: number,
  rootPc: number,
  bassPc: number,
  chordPcs: Set<number>,
  spec: ToneSpec,
  bassIsChordTone: boolean,
): Candidate | null {
  const notes = soundingNotes(frets)
  if (notes.length < spec.minStrings) {
    return null
  }

  const lowest = notes[0]
  if (lowest.pc !== bassPc) {
    return null
  }

  const intervals = new Set<number>()
  for (const note of notes) {
    if (!chordPcs.has(note.pc)) {
      const foreignBass =
        !bassIsChordTone &&
        note.pc === bassPc &&
        note.stringIndex === lowest.stringIndex
      if (!foreignBass) {
        return null
      }
      continue
    }
    if (chordPcs.has(note.pc)) {
      intervals.add((note.pc - rootPc + 12) % 12)
    }
  }

  for (const interval of spec.required) {
    if (!intervals.has(interval)) {
      return null
    }
  }

  const fretted = distinctFretted(frets)
  if (fretted.length > 4) {
    return null
  }

  const innerMutes = innerMuteCount(frets)
  if (innerMutes > 2) {
    return null
  }

  const maxFret = fretted.length ? fretted[fretted.length - 1] : 0
  const minFret = fretted.length ? fretted[0] : 0
  const span = fretted.length ? maxFret - minFret : 0
  const idealStrings = spec.minStrings <= 2 ? 3 : 4
  let score = 0
  score += intervals.size * 20
  score += spec.required.filter((interval) => intervals.has(interval)).length * 8
  score -= Math.abs(notes.length - idealStrings) * 8
  score -= windowStart * 8
  score -= innerMutes * 12
  score -= lowest.stringIndex * 4
  score -= span * 4
  score -= fretted.length * 3
  score -= maxFret
  if (notes.length > idealStrings + 1) {
    score -= (notes.length - idealStrings - 1) * 10
  }
  if (lowest.fret === 0) score += 6
  if (intervals.has(0)) score += 10

  return { frets: [...frets], score }
}

function searchVoicings(
  rootPc: number,
  bassPc: number,
  chordPcs: Set<number>,
  spec: ToneSpec,
): Candidate[] {
  const bassIsChordTone = chordPcs.has(bassPc)
  const found = new Map<string, Candidate>()

  const consider = (candidate: Candidate | null) => {
    if (!candidate) return
    const key = candidate.frets.join(',')
    const prev = found.get(key)
    if (!prev || candidate.score > prev.score) {
      found.set(key, candidate)
    }
  }

  for (let windowStart = 0; windowStart <= 11; windowStart += 1) {
    for (let bassString = 0; bassString < 6; bassString += 1) {
      const bassAllowed = new Set<number>([bassPc])
      const bassFrets = stringFrets(bassString, windowStart, bassAllowed).filter(
        (fret) => fret >= 0 && fretFitsWindow(fret, windowStart),
      )
      if (bassFrets.length === 0) continue

      const upperAllowed = new Set(chordPcs)
      if (bassIsChordTone) {
        upperAllowed.add(bassPc)
      }

      const walk = (stringIndex: number, frets: number[]) => {
        if (stringIndex === 6) {
          consider(
            evaluateCandidate(
              frets,
              windowStart,
              rootPc,
              bassPc,
              chordPcs,
              spec,
              bassIsChordTone,
            ),
          )
          return
        }

        if (stringIndex < bassString) {
          frets[stringIndex] = -1
          walk(stringIndex + 1, frets)
          return
        }

        if (stringIndex === bassString) {
          for (const fret of bassFrets) {
            frets[stringIndex] = fret
            walk(stringIndex + 1, frets)
          }
          return
        }

        for (const fret of stringFrets(stringIndex, windowStart, upperAllowed)) {
          frets[stringIndex] = fret
          walk(stringIndex + 1, frets)
        }
      }

      walk(0, [-1, -1, -1, -1, -1, -1])
    }
  }

  return [...found.values()].sort((a, b) => b.score - a.score)
}

function toPosition(absFrets: number[]): ChordPosition {
  const fretted = absFrets.filter((fret) => fret > 0)
  let baseFret = 1
  let frets = [...absFrets]

  if (fretted.length > 0) {
    const minFret = Math.min(...fretted)
    const maxFret = Math.max(...fretted)
    if (maxFret > 5) {
      baseFret = minFret
      frets = absFrets.map((fret) => (fret > 0 ? fret - minFret + 1 : fret))
    }
  }

  const unique = distinctFretted(frets)
  const fingerByFret = new Map<number, number>()
  unique.forEach((fret, index) => {
    fingerByFret.set(fret, index + 1)
  })

  const fingers = frets.map((fret) => {
    if (fret <= 0) return 0
    return fingerByFret.get(fret) ?? 0
  })

  return {
    frets,
    fingers,
    baseFret,
    barres: [],
  }
}

function relaxedSpec(spec: ToneSpec): ToneSpec {
  return {
    allowed: spec.allowed,
    required: spec.required.slice(0, Math.min(2, spec.required.length)),
    minStrings: Math.min(2, spec.minStrings),
  }
}

/** Аппликатуры, если в chords-db и локальных оверрайдах формы нет. */
export function generateChordDiagramPositions(
  chord: Chord,
): ChordPosition[] | null {
  if (chord.raw || !chord.root) {
    return null
  }

  const key = chordCacheKey(chord)
  if (cache.has(key)) {
    return cache.get(key) ?? null
  }

  const spec = tonesFor(chord.quality)
  const rootPc = pitchClass(chord.root, chord.accidental)
  if (!spec || rootPc === null) {
    cache.set(key, null)
    return null
  }

  const bassPc = chord.bass
    ? pitchClass(chord.bass.root, chord.bass.accidental)
    : rootPc
  if (bassPc === null) {
    cache.set(key, null)
    return null
  }

  const chordPcs = new Set(spec.allowed.map((interval) => (rootPc + interval) % 12))

  let ranked = searchVoicings(rootPc, bassPc, chordPcs, spec)
  if (ranked.length === 0) {
    ranked = searchVoicings(rootPc, bassPc, chordPcs, relaxedSpec(spec))
  }

  if (ranked.length === 0) {
    cache.set(key, null)
    return null
  }

  const positions = ranked.slice(0, MAX_VARIATIONS).map((item) => toPosition(item.frets))
  cache.set(key, positions)
  return positions
}

export function absoluteFrets(position: ChordPosition): number[] {
  return position.frets.map((fret) => {
    if (fret <= 0) return fret
    return fret + position.baseFret - 1
  })
}

export function soundingPitchClasses(position: ChordPosition): number[] {
  return soundingNotes(absoluteFrets(position)).map((note) => note.pc)
}
