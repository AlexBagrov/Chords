export type ChordPanelLayout = {
  columns: number
  /** true только если нормальный размер не влезает по высоте */
  compact: boolean
  widthPx: number
}

const PANEL_CHROME_PX = 52
const PANEL_MAX_COLS = 4
const PANEL_MIN_COLS = 2

const COMFORTABLE = {
  cardHeightPx: 168,
  cardWidthPx: 120,
  gapPx: 10,
  paddingPx: 24,
}

const COMPACT = {
  cardHeightPx: 118,
  cardWidthPx: 76,
  gapPx: 8,
  paddingPx: 24,
}

function panelWidth(columns: number, cardWidthPx: number, gapPx: number, paddingPx: number): number {
  return Math.ceil(columns * cardWidthPx + (columns - 1) * gapPx + paddingPx)
}

function fitsHeight(
  chordCount: number,
  columns: number,
  cardHeightPx: number,
  availableHeightPx: number,
): boolean {
  const rows = Math.ceil(chordCount / Math.max(1, columns))
  return rows * cardHeightPx + PANEL_CHROME_PX <= availableHeightPx + 0.5
}

/**
 * Сначала нормальный размер схем (при необходимости больше колонок).
 * Уменьшение (compact) — только если иначе не влезает без прокрутки.
 */
export function resolveChordPanelLayout(
  chordCount: number,
  availableHeightPx: number,
): ChordPanelLayout {
  if (chordCount <= 0) {
    return {
      columns: PANEL_MIN_COLS,
      compact: false,
      widthPx: panelWidth(
        PANEL_MIN_COLS,
        COMFORTABLE.cardWidthPx,
        COMFORTABLE.gapPx,
        COMFORTABLE.paddingPx,
      ),
    }
  }

  const maxCols = Math.min(PANEL_MAX_COLS, chordCount)

  for (let columns = PANEL_MIN_COLS; columns <= maxCols; columns += 1) {
    if (
      fitsHeight(
        chordCount,
        columns,
        COMFORTABLE.cardHeightPx,
        availableHeightPx,
      )
    ) {
      return {
        columns,
        compact: false,
        widthPx: panelWidth(
          columns,
          COMFORTABLE.cardWidthPx,
          COMFORTABLE.gapPx,
          COMFORTABLE.paddingPx,
        ),
      }
    }
  }

  for (let columns = PANEL_MIN_COLS; columns <= maxCols; columns += 1) {
    if (
      fitsHeight(chordCount, columns, COMPACT.cardHeightPx, availableHeightPx)
    ) {
      return {
        columns,
        compact: true,
        widthPx: panelWidth(
          columns,
          COMPACT.cardWidthPx,
          COMPACT.gapPx,
          COMPACT.paddingPx,
        ),
      }
    }
  }

  return {
    columns: maxCols,
    compact: true,
    widthPx: panelWidth(
      maxCols,
      COMPACT.cardWidthPx,
      COMPACT.gapPx,
      COMPACT.paddingPx,
    ),
  }
}
