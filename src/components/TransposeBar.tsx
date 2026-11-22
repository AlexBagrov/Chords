import { formatTransposeSteps } from '../lib/chords'
import CapoBadge from './CapoBadge'

type TransposeBarProps = {
  steps: number
  originalKey?: string
  currentKey?: string
  capo?: number
  onStepsChange: (steps: number) => void
}

export default function TransposeBar({
  steps,
  originalKey,
  currentKey,
  capo,
  onStepsChange,
}: TransposeBarProps) {
  return (
    <div className="transpose-bar" role="toolbar" aria-label="Транспонирование">
      <div className="transpose-controls">
        <span className="chrome-inline-label">
          {currentKey ? (
            <>
              Тональность: <strong>{currentKey}</strong>
              {steps !== 0 && originalKey ? (
                <span className="muted"> ({originalKey})</span>
              ) : null}
            </>
          ) : (
            <span className="muted">Тональность</span>
          )}
          {capo ? (
            <>
              {' '}
              <CapoBadge fret={capo} />
            </>
          ) : null}
        </span>
        <button
          type="button"
          className="transpose-btn"
          aria-label="На полтона вниз"
          onClick={() => onStepsChange(steps - 1)}
        >
          −
        </button>
        <span className="transpose-steps" aria-live="polite">
          {formatTransposeSteps(steps)}
        </span>
        <button
          type="button"
          className="transpose-btn"
          aria-label="На полтона вверх"
          onClick={() => onStepsChange(steps + 1)}
        >
          +
        </button>
        <button
          type="button"
          className="transpose-reset"
          disabled={steps === 0}
          onClick={() => onStepsChange(0)}
        >
          Сброс
        </button>
      </div>
    </div>
  )
}
