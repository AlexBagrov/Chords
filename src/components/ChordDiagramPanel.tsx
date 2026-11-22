import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { lookupChordDiagram } from '../lib/chordDiagramLookup'
import { resolveChordPanelLayout } from '../lib/chordPanelLayout'
import { formatChord, type Chord } from '../lib/chords'
import { collectUniqueChords } from '../lib/songChords'
import type { SongAst } from '../lib/chordproParse'
import { useMediaQuery } from '../hooks/useMediaQuery'
import ChordDiagram from './ChordDiagram'

type ChordDiagramPanelProps = {
  song: SongAst
  variant?: 'sidebar'
}

export default function ChordDiagramPanel({ song }: ChordDiagramPanelProps) {
  const chords = collectUniqueChords(song, { diagramsOnly: true })
  const isDesktop = useMediaQuery('(min-width: 1100px)')
  const panelRef = useRef<HTMLElement>(null)
  const [layout, setLayout] = useState({ columns: 2, compact: false, widthPx: 274 })

  useLayoutEffect(() => {
    if (!isDesktop || chords.length === 0) {
      setLayout({ columns: 2, compact: false, widthPx: 274 })
      return
    }

    const update = () => {
      const panel = panelRef.current
      const top = panel?.getBoundingClientRect().top ?? 80
      const availableHeightPx = Math.max(200, window.innerHeight - top - 12)
      const next = resolveChordPanelLayout(chords.length, availableHeightPx)
      setLayout(next)

      if (panel) {
        panel.style.setProperty('--chord-panel-cols', String(next.columns))
        panel.style.width = `${next.widthPx}px`
        panel.style.maxWidth = `${next.widthPx}px`
        panel.classList.toggle('chord-diagram-panel--compact', next.compact)
      }
    }

    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [isDesktop, chords.length, song])

  if (chords.length === 0) {
    return null
  }

  return (
    <aside
      ref={panelRef}
      className={
        layout.compact
          ? 'chord-diagram-panel chord-diagram-panel--compact'
          : 'chord-diagram-panel'
      }
      aria-label="Схемы аккордов"
      style={
        isDesktop
          ? ({
              ['--chord-panel-cols' as string]: String(layout.columns),
              width: layout.widthPx,
              maxWidth: layout.widthPx,
            } as CSSProperties)
          : undefined
      }
    >
      <h2 className="chord-diagram-panel-title">Аккорды</h2>
      <div className="chord-diagram-grid">
        {chords.map((chord) => (
          <ChordDiagramCard chord={chord} key={formatChord(chord)} />
        ))}
      </div>
    </aside>
  )
}

function ChordDiagramCard({ chord }: { chord: Chord }) {
  const label = formatChord(chord)
  const match = lookupChordDiagram(chord)
  const [variationIndex, setVariationIndex] = useState(0)

  if (!match) {
    return (
      <div className="chord-diagram-card">
        <div className="chord-diagram-card-label">{label}</div>
        <p className="muted chord-diagram-missing">Схема не найдена</p>
      </div>
    )
  }

  const count = match.positions.length
  const index = Math.min(variationIndex, count - 1)
  const position = match.positions[index]
  const canSwitch = count > 1

  return (
    <div className="chord-diagram-card">
      <div className="chord-diagram-card-label">{label}</div>
      <ChordDiagram position={position} />
      {canSwitch ? (
        <div className="chord-variation-controls">
          <button
            type="button"
            className="chord-variation-btn"
            aria-label={`Предыдущая вариация ${label}`}
            disabled={index === 0}
            onClick={() => setVariationIndex((value) => Math.max(0, value - 1))}
          >
            ‹
          </button>
          <span className="chord-variation-meta" aria-live="polite">
            {index + 1}/{count}
          </span>
          <button
            type="button"
            className="chord-variation-btn"
            aria-label={`Следующая вариация ${label}`}
            disabled={index >= count - 1}
            onClick={() =>
              setVariationIndex((value) => Math.min(count - 1, value + 1))
            }
          >
            ›
          </button>
        </div>
      ) : null}
    </div>
  )
}
