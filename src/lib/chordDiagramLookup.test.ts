import { describe, expect, it } from 'vitest'
import { formatChord, parseChord, transposeChord } from './chords'
import {
  chordToDbSuffix,
  lookupChordDiagram,
  qualityToSuffix,
} from './chordDiagramLookup'
import { parseChordpro } from './chordproParse'
import { collectUniqueChords } from './songChords'

describe('qualityToSuffix', () => {
  it('maps common qualities', () => {
    expect(qualityToSuffix('')).toBe('major')
    expect(qualityToSuffix('m')).toBe('minor')
    expect(qualityToSuffix('add9')).toBe('add9')
    expect(qualityToSuffix('7sus4')).toBe('7sus4')
    expect(qualityToSuffix('dim7')).toBe('dim7')
    expect(qualityToSuffix('sus')).toBe('sus4')
    expect(qualityToSuffix('7b9')).toBe('7b9')
    expect(qualityToSuffix('9#11')).toBe('9#11')
    expect(qualityToSuffix('maj9')).toBe('maj9')
  })
})

describe('chordToDbSuffix', () => {
  it('uses real slash suffixes from chords-db', () => {
    expect(chordToDbSuffix(parseChord('G/F#'))).toBe('/F#')
    expect(chordToDbSuffix(parseChord('Am/G'))).toBe('m/G')
    expect(chordToDbSuffix(parseChord('G'))).toBe('major')
  })

  it('does not invent slash forms for complex qualities', () => {
    expect(chordToDbSuffix(parseChord('Cadd9/E'))).toBeUndefined()
  })
})

describe('lookupChordDiagram', () => {
  it('finds shapes used in Life Is Real', () => {
    for (const token of ['G', 'Em', 'D', 'C', 'Am', 'Bm', 'F', 'F#', 'Bb', 'Cadd9']) {
      const match = lookupChordDiagram(parseChord(token))
      expect(match, token).toBeTruthy()
      expect(match!.positions[0].frets).toHaveLength(6)
    }
  })

  it('looks up real G/F# fingering, not plain G', () => {
    const slash = lookupChordDiagram(parseChord('G/F#'))
    const plain = lookupChordDiagram(parseChord('G'))
    expect(slash).toBeTruthy()
    expect(slash!.suffix).toBe('/F#')
    expect(slash!.positions[0].frets).toEqual([2, 2, 0, 0, 0, 3])
    expect(slash!.positions[0].frets).not.toEqual(plain!.positions[0].frets)
  })

  it('keeps at most two variations (e.g. Cmaj7)', () => {
    const match = lookupChordDiagram(parseChord('Cmaj7'))
    expect(match).toBeTruthy()
    expect(match!.positions.length).toBe(2)
    expect(match!.positions[0].frets).toEqual([3, 3, 2, 0, 0, 0])
    expect(match!.positions[1].baseFret).toBe(3)
  })

  it('returns null for unknown quality', () => {
    expect(lookupChordDiagram(parseChord('Gxyz'))).toBeNull()
  })

  it('finds shapes from A Kind of Magic', () => {
    for (const token of ['A7', 'Cmaj7', 'Em7', 'D7', 'D11']) {
      const match = lookupChordDiagram(parseChord(token))
      expect(match, token).toBeTruthy()
    }
  })

  it('finds shapes after quality aliases / newly mapped suffixes', () => {
    for (const token of [
      'Gsus',
      'Gsus4',
      'D7sus4',
      'E7sus4',
      'Ebdim7',
      'D7b9',
      'G7b9',
      'Gmaj9',
      'F#9#11',
      'E7b9',
      'E9#11',
      'Emaj9',
    ]) {
      const match = lookupChordDiagram(parseChord(token))
      expect(match, token).toBeTruthy()
    }
    expect(lookupChordDiagram(parseChord('Gsus'))!.suffix).toBe('sus4')
    expect(lookupChordDiagram(parseChord('Gmaj9'))!.suffix).toBe('override')
  })

  it('replaces broken B13, Bmaj9 without the root, B9#11 without the ninth and B/D# outside the window', () => {
    const thirteen = lookupChordDiagram(parseChord('B13'))
    expect(thirteen!.suffix).toBe('override')
    expect(thirteen!.positions[0].frets).toEqual([-1, 2, 1, 2, 4, 4])
    expect(thirteen!.positions[1]).toMatchObject({
      frets: [4, 1, 3, 1, 1, 2],
      baseFret: 4,
    })
    expect(thirteen!.positions[1].frets).not.toEqual([2, 2, 2, 2, 4, 4])

    const maj9 = lookupChordDiagram(parseChord('Bmaj9'))
    expect(maj9!.suffix).toBe('override')
    expect(maj9!.positions[0].frets).toEqual([2, 2, 1, 3, 2, -1])
    expect(maj9!.positions[1]).toMatchObject({
      frets: [2, 1, 3, 1, 2, -1],
      baseFret: 6,
    })
    expect(maj9!.positions[1].frets).not.toEqual([-1, -1, 1, 3, 1, 3])

    const sharp = lookupChordDiagram(parseChord('B9#11'))
    expect(sharp!.suffix).toBe('override')
    expect(sharp!.positions[0].frets).toEqual([-1, 2, 1, 2, 2, 1])
    expect(sharp!.positions[1]).toMatchObject({
      frets: [2, 1, 2, 1, 1, 2],
      baseFret: 6,
    })
    expect(sharp!.positions[1].frets).not.toEqual([-1, 2, 3, 2, 4, 2])

    const slash = lookupChordDiagram(parseChord('B/D#'))
    expect(slash!.suffix).toBe('override')
    expect(slash!.positions[0]).toMatchObject({
      frets: [-1, 5, 3, 3, 3, -1],
      baseFret: 2,
    })
    expect(slash!.positions[0].frets.every((fret) => fret <= 5)).toBe(true)
  })

  it('replaces broken C13, C9 without the seventh and C9#11 without the ninth', () => {
    const thirteen = lookupChordDiagram(parseChord('C13'))
    expect(thirteen!.suffix).toBe('override')
    expect(thirteen!.positions[0]).toMatchObject({
      frets: [-1, 2, 1, 2, 4, 4],
      baseFret: 2,
    })
    expect(thirteen!.positions[1].frets).not.toEqual([1, 1, 1, 1, 3, 3])

    const nine = lookupChordDiagram(parseChord('C9'))
    expect(nine!.suffix).toBe('override')
    expect(nine!.positions[0].frets).toEqual([3, 3, 2, 3, 3, 3])
    expect(nine!.positions[0].frets).not.toEqual([0, 3, 2, 0, 3, 0])
    expect(nine!.positions[1]).toMatchObject({
      frets: [2, 1, 2, 1, 2, 2],
      baseFret: 7,
    })

    const sharp = lookupChordDiagram(parseChord('C9#11'))
    expect(sharp!.suffix).toBe('override')
    expect(sharp!.positions[0].frets).toEqual([-1, 3, 2, 3, 3, 2])
    expect(sharp!.positions[1]).toMatchObject({
      frets: [2, 1, 2, 1, 1, 2],
      baseFret: 7,
    })
    expect(sharp!.positions[1].frets).not.toEqual([-1, 1, 2, 1, 3, 1])
  })

  it('replaces broken Fmaj9 and F13 and keeps the sixth in Fm6/C', () => {
    const maj9 = lookupChordDiagram(parseChord('Fmaj9'))
    expect(maj9!.suffix).toBe('override')
    expect(maj9!.positions[0].frets).toEqual([1, 0, 2, 0, 1, 0])
    expect(maj9!.positions[1]).toMatchObject({
      frets: [-1, 2, 1, 3, 2, -1],
      baseFret: 7,
    })
    expect(maj9!.positions[1].frets).not.toEqual([-1, -1, 2, 2, 1, 3])

    const thirteen = lookupChordDiagram(parseChord('F13'))
    expect(thirteen!.suffix).toBe('override')
    expect(thirteen!.positions[0].frets).toEqual([1, 3, 1, 2, 3, 1])
    expect(thirteen!.positions[1]).toMatchObject({
      frets: [-1, 2, 1, 2, 4, 4],
      baseFret: 7,
    })
    expect(thirteen!.positions[1].frets).not.toEqual([1, 1, 1, 2, 3, 3])

    const nine = lookupChordDiagram(parseChord('F9#11'))
    expect(nine!.suffix).toBe('override')
    expect(nine!.positions[1]).toMatchObject({
      frets: [-1, 2, 1, 2, 2, 1],
      baseFret: 7,
    })
    expect(nine!.positions[1].frets).not.toEqual([-1, -1, 1, 2, 2, 3])

    const slash = lookupChordDiagram(parseChord('Fm6/C'))
    expect(slash!.suffix).toBe('override')
    expect(slash!.positions[0].frets).toEqual([-1, 3, 3, 1, 3, -1])
    expect(slash!.positions[0].frets).not.toEqual([-1, 3, -1, 1, 1, 1])
  })

  it('replaces broken Gadd9 and keeps the ninth in G9#11', () => {
    const add9 = lookupChordDiagram(parseChord('Gadd9'))
    expect(add9!.suffix).toBe('override')
    expect(add9!.positions[0].frets).toEqual([3, 0, 0, 2, 0, 3])
    expect(add9!.positions[1].frets).toEqual([-1, 4, 3, 1, 4, 1])
    expect(add9!.positions[1].frets).not.toEqual([-1, -1, 3, 2, 1, 4])

    const maj9 = lookupChordDiagram(parseChord('Gmaj9'))
    expect(maj9!.suffix).toBe('override')
    expect(maj9!.positions[0].frets).toEqual([3, 0, 0, 0, 0, 2])
    expect(maj9!.positions[1].frets).toEqual([3, 2, 4, 2, 3, 2])

    const nine = lookupChordDiagram(parseChord('G9#11'))
    expect(nine!.suffix).toBe('override')
    expect(nine!.positions[1]).toMatchObject({
      frets: [-1, 2, 1, 2, 2, 1],
      baseFret: 9,
    })
    expect(nine!.positions[1].frets).not.toEqual([-1, -1, 1, 2, 2, 3])
  })

  it('shows root D9, a correct Dmaj9 and D9#11 with the ninth', () => {
    const d9 = lookupChordDiagram(parseChord('D9'))
    expect(d9!.suffix).toBe('override')
    expect(d9!.positions[0]).toMatchObject({
      frets: [-1, 2, 1, 2, 2, 2],
      baseFret: 4,
    })

    const dmaj9 = lookupChordDiagram(parseChord('Dmaj9'))
    expect(dmaj9!.suffix).toBe('override')
    expect(dmaj9!.positions[1].frets).toEqual([1, -1, 2, 2, 1, 3])
    expect(dmaj9!.positions[1].frets).not.toEqual([-1, 2, 1, 3, 1, -1])

    const d9sharp11 = lookupChordDiagram(parseChord('D9#11'))
    expect(d9sharp11!.suffix).toBe('override')
    expect(d9sharp11!.positions[0]).toMatchObject({
      frets: [-1, 2, 1, 2, 2, 1],
      baseFret: 4,
    })
  })

  it('shows root-position Esus2 and a playable Emadd9', () => {
    const sus = lookupChordDiagram(parseChord('Esus2'))
    expect(sus!.suffix).toBe('override')
    expect(sus!.positions[0].frets).toEqual([0, 2, 4, 4, 0, 0])

    const madd9 = lookupChordDiagram(parseChord('Emadd9'))
    expect(madd9!.suffix).toBe('override')
    expect(madd9!.positions[0].frets).toEqual([0, 2, 2, 0, 0, 2])
  })

  it('prefers standard open E7 (022130) over chords-db 020100', () => {
    const match = lookupChordDiagram(parseChord('E7'))
    expect(match).toBeTruthy()
    expect(match!.suffix).toBe('override')
    expect(match!.positions[0].frets).toEqual([0, 2, 2, 1, 3, 0])
    expect(match!.positions[1].frets).toEqual([0, 2, 0, 1, 0, 0])
  })

  it('uses local overrides when chords-db has no shape', () => {
    const missingFromDb = [
      'E/A',
      'D/C#',
      'D/G',
      'F#/A#',
      'D7/A',
      'D7/F#',
      'E7/G#',
      'Em7/G',
      'F#7/C#',
      'F#m7/E',
      'G7/B',
      'Edim/A#',
      'C/B',
      'Gm/Bb',
      'Dm/F',
      'Fm/D',
      'A5',
      'B5',
      'C5',
      'D5',
      'E5',
      'G5',
      'Eadd11',
      'E7/B',
      'E7/D',
      'E11/D',
      'E6/Ab',
      'Em6/B',
      'Em6/C#',
      'Em7/D',
      'Emaj7/G#',
    ]
    for (const token of missingFromDb) {
      const match = lookupChordDiagram(parseChord(token))
      expect(match, token).toBeTruthy()
      expect(match!.suffix).toBe('override')
      expect(match!.positions[0].frets).toHaveLength(6)
    }
    // E/A — форма из таба Hammer to Fall (x06454 → base 4)
    expect(lookupChordDiagram(parseChord('E/A'))!.positions[0]).toMatchObject({
      frets: [-1, 0, 3, 1, 2, 1],
      baseFret: 4,
    })
  })

  it('every chord in songs/*.chordpro has a diagram', () => {
    const modules = import.meta.glob('../../songs/*.chordpro', {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>

    const missing = new Set<string>()
    for (const source of Object.values(modules)) {
      const ast = parseChordpro(source)
      for (const chord of collectUniqueChords(ast, { diagramsOnly: true })) {
        if (!lookupChordDiagram(chord)) {
          missing.add(formatChord(chord))
        }
      }
    }
    expect([...missing].sort()).toEqual([])
  })

  it('every song chord still has a diagram after transpose', () => {
    const modules = import.meta.glob('../../songs/*.chordpro', {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>

    const missing = new Set<string>()
    for (const source of Object.values(modules)) {
      const ast = parseChordpro(source)
      for (const chord of collectUniqueChords(ast, { diagramsOnly: true })) {
        for (let steps = -11; steps <= 11; steps += 1) {
          const shifted = steps === 0 ? chord : transposeChord(chord, steps)
          if (!lookupChordDiagram(shifted)) {
            missing.add(formatChord(shifted))
          }
        }
      }
    }
    expect([...missing].sort()).toEqual([])
  })
})
