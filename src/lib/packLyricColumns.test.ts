import { describe, expect, it } from 'vitest'
import {
  getBoardAvailableHeightPx,
  packLyricColumns,
  rebalancePackedColumns,
} from './packLyricColumns'

describe('packLyricColumns', () => {
  it('keeps stanzas in first column while they fit by height', () => {
    const pack = packLyricColumns([100, 100, 100], [200, 250, 180], 250, 400, {
      availableWidthPx: 900,
    })
    expect(pack.columns).toEqual([[0, 1], [2]])
    expect(pack.columnWidthsPx[0]).toBe(250)
    expect(pack.columnWidthsPx[1]).toBe(0)
  })

  it('caps first column width by max line budget', () => {
    const pack = packLyricColumns([50], [900], 400, 400)
    expect(pack.columnWidthsPx[0]).toBe(400)
  })

  it('moves whole stanza to next column when it does not fit', () => {
    const pack = packLyricColumns([200, 80], [220, 220], 220, 400, {
      availableWidthPx: 900,
    })
    expect(pack.columns).toEqual([[0], [1]])
  })

  it('keeps reading order: short outro after spill stays on the right', () => {
    const pack = packLyricColumns(
      [80, 80, 80, 80, 80, 80, 40],
      [200, 200, 200, 200, 200, 200, 200],
      320,
      400,
      { availableWidthPx: 900 },
    )
    expect(pack.columns[0]).toEqual([0, 1, 2, 3])
    expect(pack.columns[1]).toEqual([4, 5, 6])
  })

  it('opens a third column when two are not enough and width allows', () => {
    const heights = [100, 100, 100, 100, 100, 100]
    const widths = heights.map(() => 200)
    const pack = packLyricColumns(heights, widths, 220, 400, {
      availableWidthPx: 900,
      maxColumns: 3,
    })
    expect(pack.columns).toHaveLength(3)
    expect(pack.columns[0]).toEqual([0, 1])
    expect(pack.columns[1]).toEqual([2, 3])
    expect(pack.columns[2]).toEqual([4, 5])
    expect(pack.columnWidthsPx[2]).toBe(0)
  })

  it('stays at two columns when board is too narrow for three', () => {
    const heights = [100, 100, 100, 100, 100, 100]
    const widths = heights.map(() => 200)
    const pack = packLyricColumns(heights, widths, 220, 400, {
      availableWidthPx: 400,
      maxColumns: 3,
    })
    expect(pack.columns.length).toBeLessThanOrEqual(2)
  })

  it('does not overfill the first column past available height', () => {
    const heights = [120, 120, 120, 120, 120, 120, 80, 80, 80]
    const widths = heights.map(() => 220)
    const pack = packLyricColumns(heights, widths, 400, 400, {
      availableWidthPx: 1000,
      maxColumns: 3,
    })
    const leftHeight = pack.columns[0]!.reduce(
      (sum, index) => sum + heights[index]!,
      0,
    )
    expect(leftHeight).toBeLessThanOrEqual(400)
    expect(pack.columns.length).toBeGreaterThan(1)
  })
})

describe('rebalancePackedColumns', () => {
  it('moves overflowing tail from column 1 to column 2', () => {
    // Как на скрине: в 1-й столбец набили слишком много
    const heights = [100, 100, 100, 100, 80, 80]
    const widths = heights.map(() => 200)
    const rebalanced = rebalancePackedColumns(
      [[0, 1, 2, 3, 4], [5]],
      heights,
      320,
      3,
      widths,
      400,
    )
    const leftHeight = rebalanced.columns[0]!.reduce(
      (sum, index) => sum + heights[index]!,
      0,
    )
    expect(leftHeight).toBeLessThanOrEqual(320)
    expect(rebalanced.columns[0]).toEqual([0, 1, 2])
    expect(rebalanced.columns[1]![0]).toBe(3)
  })

  it('opens third column when second also overflows', () => {
    const heights = [150, 150, 150, 150, 150, 150]
    const widths = heights.map(() => 200)
    const rebalanced = rebalancePackedColumns(
      [[0, 1, 2, 3, 4, 5]],
      heights,
      320,
      3,
      widths,
      400,
    )
    expect(rebalanced.columns.length).toBe(3)
    for (const col of rebalanced.columns) {
      const height = col.reduce((sum, index) => sum + heights[index]!, 0)
      expect(height).toBeLessThanOrEqual(320)
    }
  })
})

describe('getBoardAvailableHeightPx', () => {
  it('uses clientHeight capped by CSS max-height', () => {
    let heightStyle = ''
    const board = {
      getBoundingClientRect: () => ({ top: 100 }),
      style: {
        get height() {
          return heightStyle
        },
        set height(value: string) {
          heightStyle = value
        },
      },
      get clientHeight() {
        // Как браузер: height 10000px упирается в max-height 500
        return heightStyle === '10000px' ? 500 : 200
      },
    } as HTMLElement

    const originalInnerHeight = window.innerHeight
    Object.defineProperty(window, 'innerHeight', { value: 1000, configurable: true })

    expect(getBoardAvailableHeightPx(board)).toBe(Math.floor(500 * 0.94))

    Object.defineProperty(window, 'innerHeight', {
      value: originalInnerHeight,
      configurable: true,
    })
  })
})
