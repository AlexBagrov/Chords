import { describe, expect, it } from 'vitest'
import { parseChord } from './chords'
import {
  absoluteFrets,
  generateChordDiagramPositions,
  soundingPitchClasses,
} from './chordVoicing'

const OPEN_PC = [4, 9, 2, 7, 11, 4]

function pcAt(stringIndex: number, fret: number): number {
  return (OPEN_PC[stringIndex] + fret) % 12
}

describe('generateChordDiagramPositions', () => {
  it('returns null for unknown quality', () => {
    expect(generateChordDiagramPositions(parseChord('Gxyz'))).toBeNull()
  })

  it('builds slash and add11 shapes with the right bass', () => {
    const cases: { token: string; bass: number; allowed: number[] }[] = [
      { token: 'C#/F#', bass: 6, allowed: [1, 5, 8, 6] },
      { token: 'F#m/E', bass: 4, allowed: [6, 9, 1, 4] },
      { token: 'F#add11', bass: 6, allowed: [6, 10, 1, 11] },
      { token: 'A#5', bass: 10, allowed: [10, 5] },
      { token: 'C#7/G#', bass: 8, allowed: [1, 5, 8, 11] },
      { token: 'E6/Ab', bass: 8, allowed: [4, 8, 11, 1] },
    ]

    for (const item of cases) {
      const positions = generateChordDiagramPositions(parseChord(item.token))
      expect(positions, item.token).toBeTruthy()
      const frets = absoluteFrets(positions![0])
      const sounding = frets
        .map((fret, stringIndex) =>
          fret < 0 ? null : { stringIndex, pc: pcAt(stringIndex, fret) },
        )
        .filter((note): note is { stringIndex: number; pc: number } => note !== null)

      expect(sounding.length, item.token).toBeGreaterThan(1)
      expect(sounding[0].pc, item.token).toBe(item.bass)
      for (const pc of soundingPitchClasses(positions![0])) {
        expect(item.allowed, `${item.token} pc ${pc}`).toContain(pc)
      }
    }
  })
})
