import { canNavigateToActivity } from '../game/engine/play-navigation'

export function StepTrail({ labels, completed, current, onNavigate }: {
  labels: readonly string[]
  completed: readonly boolean[]
  current: number | null
  onNavigate: (index: number) => void
}) {
  const frontier = completed.findIndex((value) => !value)
  const reason = frontier < 0 ? '' : `Complete ${labels[frontier]?.toLowerCase()} first.`
  return (
    <nav aria-label="Level activities" className="step-trail">
      <ol style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))` }}>
        {labels.map((label, index) => {
          const available = canNavigateToActivity(completed, index)
          const active = current === index
          return (
            <li key={`${index}-${label}`} data-completed={completed[index]}>
              <button
                type="button"
                aria-label={`${label}, ${completed[index] ? 'completed' : active ? 'current' : available ? 'available' : `upcoming. ${reason}`}`}
                aria-current={active ? 'step' : undefined}
                disabled={!available}
                onClick={() => onNavigate(index)}
              >
                <span className="step-trail-dot" aria-hidden="true">
                  {completed[index] ? <svg viewBox="0 0 16 16" fill="none"><path d="m3 8 3 3 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg> : <span />}
                </span>
                <span className="step-trail-label" aria-hidden="true">{label}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
