import { useState } from 'react'
import { evaluateLabExercise, type LabExercise, type LabExerciseResponses, type LabExerciseValue } from '../../game/engine/labs/exercises'

/** Finite evidence choices stay beside the actual sources and current operations. */
export function LabInvestigation({ exercise, responses, locked, onChange, passages = {}, checked, canCheck, onCheck }: {
  exercise: LabExercise
  responses: LabExerciseResponses
  locked: boolean
  onChange: (id: string, value: LabExerciseValue) => void
  passages?: Readonly<Record<string, { title: string; text: string }>>
  /** Omitted for legacy investigations with immediate feedback. */
  checked?: boolean
  canCheck?: boolean
  onCheck?: () => void
}) {
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set())
  const result = evaluateLabExercise(exercise, responses)
  return (
    <section aria-label="Your investigation" className="grid gap-4 border-y border-line py-4">
      <h3 className="font-display text-lg font-bold text-hi">Your investigation</h3>
      {!exercise.ready && <p role="status" className="font-ui text-body text-mid">This setup does not supply enough evidence for the investigation. Inspect another setup.</p>}
      {exercise.excerptSources && <section aria-label="Evidence excerpts" className="grid gap-3">
        <h4 className="font-ui text-body font-semibold text-hi">Evidence excerpts</h4>
        <p className="font-ui text-body text-mid">Read these exact excerpts before deciding. Open a passage for its full text and provenance.</p>
        {exercise.excerptSources.map((source, index) => <article key={source.id} className="min-w-0 border-t border-line pt-3">
          <h5 className="font-ui text-body font-semibold text-hi">Passage {String.fromCharCode(65 + index)}</h5>
          <p className="mt-2 whitespace-pre-wrap break-words font-ui text-body leading-relaxed text-hi">{source.text}</p>
          <details className="mt-2">
            <summary className="min-h-11 cursor-pointer py-3 font-ui text-body text-mid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Full passage and provenance · {String.fromCharCode(65 + index)}</summary>
            <p className="font-ui text-body text-mid">{source.title} · {source.provenance}</p>
            <p className="mt-2 whitespace-pre-wrap break-words font-ui text-body leading-relaxed text-hi">{source.fullText}</p>
          </details>
        </article>)}
      </section>}
      {exercise.rankComparison && <section aria-label="Needed passage across rankings" className="min-w-0 border-y border-line py-3">
        <h4 className="font-ui text-body font-semibold text-hi">Needed passage across rankings</h4>
        <p className="mt-2 break-words font-ui text-body text-hi">{exercise.rankComparison.title}</p>
        <dl className="mt-3 grid grid-cols-3 gap-2 font-ui text-body text-mid">
          <div><dt>Keyword position</dt><dd className="mt-1 font-code text-lg text-hi">{exercise.rankComparison.keywordRank ?? 'Absent'}</dd></div>
          <div><dt>Vector position</dt><dd className="mt-1 font-code text-lg text-hi">{exercise.rankComparison.vectorRank ?? 'Absent'}</dd></div>
          <div><dt>Fused position</dt><dd className="mt-1 font-code text-lg text-hi">{exercise.rankComparison.fusedRank ?? 'Absent'}</dd></div>
        </dl>
        <p className="mt-3 font-ui text-body text-mid">The local fusion keeps {exercise.rankComparison.keptCount} results. Component positions come from the same keyword and vector rankers on this corpus.</p>
      </section>}
      {exercise.comparison && <section aria-label="Recorded comparison case" className="min-w-0 border-y border-line py-3">
        <h4 className="font-ui text-body font-semibold text-hi">Recorded comparison case</h4>
        <p className="mt-2 break-words font-ui text-body text-mid">Question: {exercise.comparison.query}</p>
        <p className="mt-2 whitespace-pre-wrap break-words font-ui text-body leading-relaxed text-hi">{exercise.comparison.response}</p>
        <p className="mt-2 font-ui text-body text-mid">This saved reply has its own supplied context. Inspect it before checking the claims below.</p>
        {exercise.comparison.sources.map(source => <details key={source.docId} className="mt-2 border-t border-line">
          <summary className="min-h-11 cursor-pointer py-3 font-ui text-body text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Supplied passage · {source.title}</summary>
          <p className="whitespace-pre-wrap break-words font-ui text-body leading-relaxed text-hi">{source.text}</p>
        </details>)}
      </section>}
      {exercise.tasks.map((task, index) => {
        const feedback = result.feedback[index]
        const answered = checked !== false && (feedback?.status === 'correct' || feedback?.status === 'incorrect')
        const correctLabels = task.options.filter((option) => task.acceptedValues.includes(option.value)).map((option) => option.label)
        const movable = task.id === 'context-order' && typeof task.options[0]?.value === 'string' && task.options[0].value.startsWith('[')
        const currentOrder = task.options.find((option) => option.value === responses[task.id])?.contextOrderIds ?? task.contextOrderIds ?? []
        const move = (index: number, offset: number) => {
          const nextOrder = [...currentOrder]
          const target = index + offset
          const current = nextOrder[index]
          if (target < 0 || target >= nextOrder.length || current === undefined) return
          nextOrder[index] = nextOrder[target]!
          nextOrder[target] = current
          const option = task.options.find((candidate) => JSON.stringify(candidate.contextOrderIds) === JSON.stringify(nextOrder))
          if (option) onChange(task.id, option.value)
        }
        return (
          <fieldset key={task.id} className="min-w-0">
            <legend className="mb-2 whitespace-pre-wrap font-ui text-body font-semibold leading-relaxed text-hi">{task.prompt}</legend>
            {movable ? <><ol className="grid gap-2" aria-label="Arrange search context">
              {currentOrder.map((id, passageIndex) => <li key={id} data-passage-id={id} className="min-w-0 border-t border-line py-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 font-ui text-body leading-relaxed text-hi">{passageIndex + 1}. {passages[id]?.title ?? id}</p>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" disabled={locked || passageIndex === 0} onClick={() => move(passageIndex, -1)} aria-label={`Move passage ${passageIndex + 1} up`} className="press min-h-11 min-w-11 border border-line px-2 font-ui text-sm font-semibold text-hi disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Up</button>
                    <button type="button" disabled={locked || passageIndex === currentOrder.length - 1} onClick={() => move(passageIndex, 1)} aria-label={`Move passage ${passageIndex + 1} down`} className="press min-h-11 min-w-11 border border-line px-2 font-ui text-sm font-semibold text-hi disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Down</button>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 break-words font-ui text-body leading-relaxed text-mid">{passages[id]?.text.split('\n').find((line) => line.trim() && !line.startsWith('#'))}</p>
                <details className="mt-1">
                  <summary className="flex min-h-11 cursor-pointer items-center font-ui text-sm font-semibold text-retrieval underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Read full passage</summary>
                  <p className="mt-2 whitespace-pre-wrap break-words font-ui text-body leading-relaxed text-hi">{passages[id]?.text}</p>
                </details>
              </li>)}
            </ol><button type="button" disabled={locked} onClick={() => {
              const option = task.options.find((candidate) => JSON.stringify(candidate.contextOrderIds) === JSON.stringify(currentOrder))
              if (option) onChange(task.id, option.value)
            }} className="press mt-2 min-h-11 border border-line px-3 font-ui text-body text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Use this order</button></> : <div className="grid gap-2">
              {task.options.map((option, optionIndex) => (
                <label key={`${typeof option.value}:${String(option.value)}`} className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-sm border p-3 font-ui text-body leading-relaxed ${responses[task.id] === option.value ? 'border-retrieval text-hi' : 'border-line text-mid'}`}>
                  <input type="radio" name={task.id} value={optionIndex} checked={responses[task.id] === option.value} disabled={locked}
                    onChange={() => onChange(task.id, option.value)} className="mt-1 accent-[var(--rq-retrieval)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval" />
                  <span className="min-w-0 break-words">{option.label}</span>
                </label>
              ))}
            </div>}
            {answered && <div role="status" className={`mt-2 font-ui text-body leading-relaxed ${feedback.correct ? 'text-evalmint' : 'text-danger'}`}>
              <p>{feedback.correct ? 'Matches the evidence.' : task.wrongFeedback ?? (movable ? 'This order misses the placement requirement. Inspect the passages and move the needed evidence.' : 'Check your choice against the source evidence.')}</p>
              {!feedback.correct && !revealed.has(task.id) && <button type="button" onClick={() => setRevealed((current) => new Set([...current, task.id]))} className="press mt-2 min-h-11 border border-line px-3 font-ui text-body text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Show correction</button>}
              {!feedback.correct && revealed.has(task.id) && <p className="mt-2 text-hi">{movable ? `One supported order: ${correctLabels[0]}.` : `Supported choice: ${correctLabels.join(' or ')}.`}</p>}
              {(feedback.correct || revealed.has(task.id)) && <>
                {task.evidenceQuotes?.map((quote) => <blockquote key={quote} className="mt-2 border-t border-line pt-2 whitespace-pre-wrap text-hi">{quote}</blockquote>)}
                {task.evidence && <p className="mt-1 whitespace-pre-wrap text-mid">{task.evidence}</p>}
              </>}
            </div>}
          </fieldset>
        )
      })}
      {onCheck && <div className="border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={locked || !canCheck} onClick={onCheck} className="press min-h-11 border border-retrieval px-4 font-ui text-body font-semibold text-hi disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Check decision</button>
          {checked && <span className="font-ui text-body font-semibold text-evalmint">Current decision checked</span>}
        </div>
        <p className="mt-2 font-ui text-body leading-relaxed text-mid">{checked ? 'Decision checked for this setup. Changing a choice or query requires a new check.' : 'Select every required response, including other query tabs, then check. System goals alone do not complete this practice.'}</p>
      </div>}
    </section>
  )
}
