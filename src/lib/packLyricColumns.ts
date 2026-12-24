export type LyricColumnPack = {
  /** Индексы куплетов по колонкам (1–3), слева направо, порядок чтения сохранён. */
  columns: number[][]
  /**
   * Ширина колонок в px. Для последней колонки — 0 (растягивается на остаток).
   * Для остальных — по самой длинной строке внутри колонки.
   */
  columnWidthsPx: number[]
}

const COLUMN_GAP_PX = 40 // ~2.5rem
const MIN_COL_WIDTH_PX = 160
const DEFAULT_MAX_COLUMNS = 3

export type PackLyricColumnsOptions = {
  maxColumns?: number
  /** Ширина области текста — чтобы понять, влезут ли 3 колонки. */
  availableWidthPx?: number
}

export function resolveMaxColumns(
  availableWidthPx: number | undefined,
  requested: number = DEFAULT_MAX_COLUMNS,
): number {
  if (availableWidthPx == null || !Number.isFinite(availableWidthPx)) {
    return Math.min(requested, DEFAULT_MAX_COLUMNS)
  }

  for (let cols = Math.min(requested, DEFAULT_MAX_COLUMNS); cols >= 1; cols -= 1) {
    const need = MIN_COL_WIDTH_PX * cols + COLUMN_GAP_PX * Math.max(0, cols - 1)
    if (availableWidthPx >= need) return cols
  }
  return 1
}

function buildColumnWidths(
  columns: number[][],
  stanzaMaxLineWidths: number[],
  maxLineWidthPx: number,
): number[] {
  return columns.map((colIndexes, colIndex) => {
    const isLast = colIndex === columns.length - 1
    if (isLast && columns.length > 1) return 0

    let width = MIN_COL_WIDTH_PX
    for (const stanzaIndex of colIndexes) {
      const lineWidth = stanzaMaxLineWidths[stanzaIndex] ?? 0
      width = Math.max(width, Math.min(lineWidth, maxLineWidthPx))
    }
    return Math.ceil(width)
  })
}

function columnHeight(
  colIndexes: number[],
  stanzaHeights: number[],
): number {
  return colIndexes.reduce(
    (sum, stanzaIndex) => sum + Math.max(0, stanzaHeights[stanzaIndex] ?? 0),
    0,
  )
}

/**
 * Раскладывает куплеты в 1–3 колонки по высоте экрана.
 * Перенос только вперёд (порядок чтения).
 */
export function packLyricColumns(
  stanzaHeights: number[],
  stanzaMaxLineWidths: number[],
  availableHeightPx: number,
  maxLineWidthPx: number,
  options: PackLyricColumnsOptions = {},
): LyricColumnPack {
  const maxColumns = resolveMaxColumns(
    options.availableWidthPx,
    options.maxColumns ?? DEFAULT_MAX_COLUMNS,
  )

  const columns: number[][] = Array.from({ length: maxColumns }, () => [])
  const heights = Array.from({ length: maxColumns }, () => 0)
  let currentCol = 0

  for (let index = 0; index < stanzaHeights.length; index += 1) {
    const height = Math.max(0, stanzaHeights[index] ?? 0)
    const isEmptyCol = columns[currentCol]!.length === 0
    const fitsCurrent =
      isEmptyCol || heights[currentCol]! + height <= availableHeightPx + 0.5

    if (fitsCurrent) {
      columns[currentCol]!.push(index)
      heights[currentCol]! += height
      continue
    }

    if (currentCol < maxColumns - 1) {
      currentCol += 1
      columns[currentCol]!.push(index)
      heights[currentCol]! += height
      continue
    }

    columns[currentCol]!.push(index)
    heights[currentCol]! += height
  }

  const usedColumns = columns.filter((col) => col.length > 0)
  return {
    columns: usedColumns,
    columnWidthsPx: buildColumnWidths(
      usedColumns,
      stanzaMaxLineWidths,
      maxLineWidthPx,
    ),
  }
}

/**
 * Если колонка выше бюджета — переносим последние куплеты в следующий столбец
 * (или открываем новый), пока не влезет. Один куплет не рвём.
 */
export function rebalancePackedColumns(
  columns: number[][],
  stanzaHeights: number[],
  availableHeightPx: number,
  maxColumns: number,
  stanzaMaxLineWidths: number[],
  maxLineWidthPx: number,
): LyricColumnPack {
  const next = columns.map((col) => [...col])

  let col = 0
  while (col < next.length) {
    const canOpenMore = next.length < maxColumns
    const isLast = col === next.length - 1
    let height = columnHeight(next[col]!, stanzaHeights)

    while (
      height > availableHeightPx + 0.5 &&
      next[col]!.length > 1 &&
      (!isLast || canOpenMore || col < next.length - 1)
    ) {
      const stanzaIndex = next[col]!.pop()
      if (stanzaIndex == null) break

      if (col + 1 >= next.length) {
        if (next.length >= maxColumns) {
          next[col]!.push(stanzaIndex)
          break
        }
        next.push([stanzaIndex])
      } else {
        next[col + 1]!.unshift(stanzaIndex)
      }

      height = columnHeight(next[col]!, stanzaHeights)
    }

    col += 1
  }

  const used = next.filter((colIndexes) => colIndexes.length > 0)
  return {
    columns: used,
    columnWidthsPx: buildColumnWidths(used, stanzaMaxLineWidths, maxLineWidthPx),
  }
}

export function maxLineWidthBudgetPx(
  viewportWidth = window.innerWidth,
  columnCount = 2,
  availableWidthPx?: number,
): number {
  const byViewport = Math.floor(viewportWidth * 0.45)
  if (availableWidthPx == null || columnCount <= 1) {
    return byViewport
  }
  const byBoard = Math.floor(
    (availableWidthPx - COLUMN_GAP_PX * (columnCount - 1)) / columnCount,
  )
  return Math.max(MIN_COL_WIDTH_PX, Math.min(byViewport, byBoard))
}

/**
 * Реальная высота области текста.
 * Хит: временно просим огромную height — clientHeight упрётся в CSS max-height.
 */
export function getBoardAvailableHeightPx(board: HTMLElement): number {
  const topRoom = window.innerHeight - board.getBoundingClientRect().top - 8
  const prevHeight = board.style.height
  board.style.height = '10000px'
  const cappedByCss = board.clientHeight
  board.style.height = prevHeight

  const raw = Math.min(
    topRoom,
    cappedByCss > 50 ? cappedByCss : topRoom,
  )
  // Запас: лучше раньше перенести куплет, чем получить скролл
  return Math.max(120, Math.floor(raw * 0.94))
}

export { COLUMN_GAP_PX, MIN_COL_WIDTH_PX, DEFAULT_MAX_COLUMNS }
