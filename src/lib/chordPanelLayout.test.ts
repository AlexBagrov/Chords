import { describe, expect, it } from 'vitest'
import { resolveChordPanelLayout } from './chordPanelLayout'

describe('resolveChordPanelLayout', () => {
  it('keeps comfortable size when few chords fit in 2 columns', () => {
    const layout = resolveChordPanelLayout(4, 900)
    expect(layout.compact).toBe(false)
    expect(layout.columns).toBe(2)
  })

  it('adds columns before shrinking diagrams', () => {
    // При комфортной высоте карточки ~168px и chrome 52:
    // 8 аккордов в 2 колонки = 4 ряда ≈ 724px — не влезет в 500.
    // В 3 колонки = 3 ряда ≈ 556 — ещё нет.
    // В 4 колонки = 2 ряда ≈ 388 — влезет без compact.
    const layout = resolveChordPanelLayout(8, 500)
    expect(layout.compact).toBe(false)
    expect(layout.columns).toBe(4)
  })

  it('uses compact only when comfortable cannot fit', () => {
    // Очень мало высоты: даже 4 колонки комфортно не влезают
    const layout = resolveChordPanelLayout(8, 280)
    expect(layout.compact).toBe(true)
    expect(layout.columns).toBeGreaterThanOrEqual(2)
  })
})
