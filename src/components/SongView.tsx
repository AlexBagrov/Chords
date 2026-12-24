import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { formatChord } from '../lib/chords'
import { buildChordLyricSegments } from '../lib/chordLyricSegments'
import type { InlinePart, SongAst, SongBlock } from '../lib/chordproParse'
import {
  COLUMN_GAP_PX,
  DEFAULT_MAX_COLUMNS,
  getBoardAvailableHeightPx,
  maxLineWidthBudgetPx,
  packLyricColumns,
  rebalancePackedColumns,
  resolveMaxColumns,
  type LyricColumnPack,
} from '../lib/packLyricColumns'
import { groupSongStanzas } from '../lib/songStanzas'
import { useMediaQuery } from '../hooks/useMediaQuery'
import ChordDiagramPanel from './ChordDiagramPanel'

type SongViewProps = {
  song: SongAst
}

function ChordLyricLine({ parts }: { parts: InlinePart[] }) {
  const hasChords = parts.some((part) => part.type === 'chord')

  if (!hasChords) {
    const text = parts.map((part) => (part.type === 'text' ? part.text : '')).join('')
    return <div className="lyric-line lyric-only">{text || '\u00a0'}</div>
  }

  const segments = buildChordLyricSegments(parts)
  const chordsOnly = segments.every(
    (segment) => !segment.lyric || /^\s*$/.test(segment.lyric),
  )

  return (
    <div
      className={
        chordsOnly ? 'chord-lyric-line chord-lyric-line--chords-only' : 'chord-lyric-line'
      }
    >
      {segments.map((segment, index) => (
        <span
          className="chord-lyric-seg"
          key={`${index}-${segment.chord ? formatChord(segment.chord) : ''}-${segment.lyric}-${segment.padAfter}`}
          style={
            segment.padAfter > 0
              ? { marginRight: `${segment.padAfter * 0.7}ch` }
              : undefined
          }
        >
          <span className="chord-name">
            {segment.chord ? formatChord(segment.chord) : '\u00a0'}
          </span>
          {!chordsOnly ? (
            <span className="lyric-text">{segment.lyric || '\u00a0'}</span>
          ) : null}
        </span>
      ))}
    </div>
  )
}

function BlockView({ block }: { block: SongBlock }) {
  if (block.type === 'empty') {
    return <div className="song-empty-line" />
  }
  if (block.type === 'section') {
    return <h2 className="song-section">{block.name}</h2>
  }
  return <ChordLyricLine parts={block.parts} />
}

function StanzaView({ blocks }: { blocks: SongBlock[] }) {
  return (
    <div className="song-stanza">
      {blocks.map((block, blockIndex) => (
        <BlockView block={block} key={blockIndex} />
      ))}
    </div>
  )
}

function measureStanzaMetrics(
  root: HTMLElement,
  maxLineWidthPx: number,
): { heights: number[]; maxLineWidths: number[] } {
  const nodes = [...root.querySelectorAll<HTMLElement>(':scope > .song-stanza')]
  const previousStyles = nodes.map((node) => ({
    maxWidth: node.style.maxWidth,
    width: node.style.width,
  }))

  for (const node of nodes) {
    node.style.maxWidth = `${maxLineWidthPx}px`
    node.style.width = `${maxLineWidthPx}px`
  }

  void root.offsetHeight

  const heights: number[] = []
  const maxLineWidths: number[] = []

  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index]!
    const top = node.offsetTop
    const nextTop =
      index + 1 < nodes.length
        ? nodes[index + 1]!.offsetTop
        : top + node.offsetHeight
    heights.push(Math.max(0, nextTop - top))

    let lineWidth = 0
    node
      .querySelectorAll<HTMLElement>(
        '.chord-lyric-line, .lyric-line, .song-section',
      )
      .forEach((line) => {
        lineWidth = Math.max(lineWidth, line.scrollWidth)
      })
    maxLineWidths.push(Math.min(lineWidth, maxLineWidthPx))
  }

  nodes.forEach((node, index) => {
    node.style.maxWidth = previousStyles[index]!.maxWidth
    node.style.width = previousStyles[index]!.width
  })

  return { heights, maxLineWidths }
}

function measureRenderedColumnHeights(board: HTMLElement): number[] {
  return [...board.querySelectorAll<HTMLElement>(':scope .song-lyrics-col')].map(
    (column) => {
      const stanzas = [
        ...column.querySelectorAll<HTMLElement>(':scope > .song-stanza'),
      ]
      if (stanzas.length === 0) return 0
      const first = stanzas[0]!.getBoundingClientRect()
      const last = stanzas[stanzas.length - 1]!.getBoundingClientRect()
      return Math.ceil(last.bottom - first.top)
    },
  )
}

export default function SongView({ song }: SongViewProps) {
  const isDesktop = useMediaQuery('(min-width: 1100px)')
  const stanzas = useMemo(() => groupSongStanzas(song.blocks), [song.blocks])
  const measureRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const [pack, setPack] = useState<LyricColumnPack | null>(null)
  const stanzaHeightsRef = useRef<number[]>([])
  const stanzaWidthsRef = useRef<number[]>([])
  const packPassRef = useRef(0)
  const suppressObserverRef = useRef(false)

  useLayoutEffect(() => {
    if (!isDesktop) {
      setPack(null)
      packPassRef.current = 0
      if (boardRef.current) {
        boardRef.current.style.height = ''
      }
      return
    }

    const measureRoot = measureRef.current
    const board = boardRef.current
    if (!measureRoot || !board) return

    const update = () => {
      if (suppressObserverRef.current) return

      board.style.height = ''
      const availableWidthPx = board.clientWidth
      const availableHeightPx = getBoardAvailableHeightPx(board)
      board.style.height = `${availableHeightPx}px`

      const maxColumns = resolveMaxColumns(availableWidthPx, DEFAULT_MAX_COLUMNS)
      const maxLineWidthPx = maxLineWidthBudgetPx(
        window.innerWidth,
        maxColumns,
        availableWidthPx,
      )
      const { heights, maxLineWidths } = measureStanzaMetrics(
        measureRoot,
        maxLineWidthPx,
      )
      stanzaHeightsRef.current = heights
      stanzaWidthsRef.current = maxLineWidths

      const initial = packLyricColumns(
        heights,
        maxLineWidths,
        availableHeightPx,
        maxLineWidthPx,
        { maxColumns, availableWidthPx },
      )
      packPassRef.current = 0
      setPack(initial)
    }

    update()

    const onResize = () => update()
    window.addEventListener('resize', onResize)

    const sizeObserver = new ResizeObserver(() => update())
    sizeObserver.observe(board)
    sizeObserver.observe(measureRoot)

    return () => {
      window.removeEventListener('resize', onResize)
      sizeObserver.disconnect()
    }
  }, [isDesktop, stanzas, song])

  // Второй проход: меряем реальные высоты куплетов в колонках и сдвигаем хвост.
  useLayoutEffect(() => {
    if (!isDesktop || !pack || !boardRef.current) return
    if (packPassRef.current >= 4) return

    const board = boardRef.current
    const availableHeightPx =
      board.clientHeight || getBoardAvailableHeightPx(board)
    const columnHeights = measureRenderedColumnHeights(board)
    const availableWidthPx = board.clientWidth
    const maxColumns = resolveMaxColumns(availableWidthPx, DEFAULT_MAX_COLUMNS)

    const needsFix = columnHeights.some((height, index) => {
      if (height <= availableHeightPx + 2) return false
      const isLast = index === pack.columns.length - 1
      if (!isLast) return true
      return pack.columns.length < maxColumns && (pack.columns[index]?.length ?? 0) > 1
    })

    if (!needsFix) return

    // Берём фактические высоты из DOM — именно они расходятся с оффскрин-замером
    const liveHeights = [...stanzaHeightsRef.current]
    const columns = [...board.querySelectorAll<HTMLElement>(':scope .song-lyrics-col')]
    columns.forEach((column, colIndex) => {
      const nodes = [
        ...column.querySelectorAll<HTMLElement>(':scope > .song-stanza'),
      ]
      const indexes = pack.columns[colIndex] ?? []
      nodes.forEach((node, nodeIndex) => {
        const stanzaIndex = indexes[nodeIndex]
        if (stanzaIndex == null) return
        const top = node.getBoundingClientRect().top
        const next = nodes[nodeIndex + 1]
        const bottom = next
          ? next.getBoundingClientRect().top
          : node.getBoundingClientRect().bottom
        liveHeights[stanzaIndex] = Math.max(
          liveHeights[stanzaIndex] ?? 0,
          Math.ceil(bottom - top),
        )
      })
    })
    stanzaHeightsRef.current = liveHeights

    const maxLineWidthPx = maxLineWidthBudgetPx(
      window.innerWidth,
      maxColumns,
      availableWidthPx,
    )
    const stanzaWidths =
      stanzaWidthsRef.current.length > 0
        ? stanzaWidthsRef.current
        : pack.columns.flat().map(() => maxLineWidthPx)

    const rebalanced = rebalancePackedColumns(
      pack.columns,
      liveHeights,
      availableHeightPx,
      maxColumns,
      stanzaWidths,
      maxLineWidthPx,
    )

    const same =
      rebalanced.columns.length === pack.columns.length &&
      rebalanced.columns.every(
        (col, index) =>
          col.length === pack.columns[index]!.length &&
          col.every((stanzaIndex, j) => stanzaIndex === pack.columns[index]![j]),
      )

    if (!same) {
      suppressObserverRef.current = true
      packPassRef.current += 1
      setPack(rebalanced)
      requestAnimationFrame(() => {
        suppressObserverRef.current = false
      })
    }
  }, [isDesktop, pack, stanzas, song])

  if (!isDesktop) {
    return (
      <div className="song-layout">
        <div className="song-lyrics">
          {stanzas.map((stanza, index) => (
            <StanzaView blocks={stanza} key={index} />
          ))}
        </div>
        <ChordDiagramPanel song={song} variant="sidebar" />
      </div>
    )
  }

  const packedColumns = pack?.columns ?? [stanzas.map((_, index) => index)]
  const columnWidths = pack?.columnWidthsPx

  return (
    <div className="song-layout song-layout--desktop">
      <div
        className="song-lyrics-measure"
        ref={measureRef}
        aria-hidden="true"
      >
        {stanzas.map((stanza, index) => (
          <StanzaView blocks={stanza} key={index} />
        ))}
      </div>

      <div className="song-lyrics-board" ref={boardRef}>
        <div
          className={
            packedColumns.length === 1
              ? 'song-lyrics-columns song-lyrics-columns--single'
              : 'song-lyrics-columns'
          }
          style={
            {
              ['--song-col-gap' as string]: `${COLUMN_GAP_PX}px`,
              ['--song-col-count' as string]: String(packedColumns.length),
            } as CSSProperties
          }
        >
          {packedColumns.map((indexes, colIndex) => {
            const widthPx = columnWidths?.[colIndex] ?? 0
            const isLast = colIndex === packedColumns.length - 1
            const isFlex = isLast && packedColumns.length > 1

            return (
              <div
                className={
                  isFlex
                    ? 'song-lyrics-col song-lyrics-col--flex'
                    : 'song-lyrics-col song-lyrics-col--fixed'
                }
                key={colIndex}
                style={
                  !isFlex && widthPx > 0
                    ? { flexBasis: widthPx, width: widthPx, maxWidth: widthPx }
                    : undefined
                }
              >
                {indexes.map((stanzaIndex) => (
                  <StanzaView
                    blocks={stanzas[stanzaIndex]!}
                    key={`${colIndex}-${stanzaIndex}`}
                  />
                ))}
              </div>
            )
          })}
        </div>
      </div>

      <ChordDiagramPanel song={song} variant="sidebar" />
    </div>
  )
}
