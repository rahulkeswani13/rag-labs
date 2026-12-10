import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { INCIDENT_CATALOG, getIncident } from '../content/incidents'
import {
  applyChoice,
  incidentXp,
  isIncidentOver,
  startIncident,
  type IncidentGrade,
  type IncidentGraph,
  type IncidentState,
} from '../game/engine/incident'
import { useProgress } from '../game/state/progress'
import { haircutXp, resolveHints, type HintTier } from '../game/engine/hints'
import { isHeldKey } from '../game/engine/play-input'
import { INCIDENT_FALLBACK } from '../content/format-hints'
import { HintLadder } from '../design/widgets/HintLadder'
import { isOn } from '../config/features'
import { Raggy } from '../design/visuals/Raggy'
import { sfx } from '../design/audio'
import { burst } from '../design/confetti'
import { Button } from '../design/primitives'
import { ReportLink } from '../design/ReportLink'
import {
  applyIncidentSelection,
  incidentChoiceIndexFromKey,
  resetIncidentSelection,
  selectIncidentChoice,
  type IncidentSelectionState,
} from '../game/engine/incident-selection'

function gradeClass(grade: IncidentGrade): string {
  if (grade === 'A' || grade === 'S') return 'text-evalmint'
  if (grade === 'B') return 'text-medal'
  return 'text-danger'
}

function Picker() {
  const best = useProgress((s) => s.incidentBest)
  const n = Object.keys(best).length
  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-3xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center gap-2 font-code text-xs text-mid">
        <Link to="/" className="inline-flex min-h-11 items-center hover:text-hi">← Map</Link>
        <span className="ml-auto uppercase tracking-widest">Incident catalog · 8 classes</span>
      </header>
      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight">Pick an incident</h1>
      <p className="mt-2 max-w-xl font-ui text-body leading-relaxed text-mid">
        Diagnose production RAG failures. Best grade per class is saved. {isOn('readiness') ? 'Readiness uses your best 3 grades.' : ''}
        {n > 0 ? ` Cleared ${n}/8.` : ' None graded yet.'}
      </p>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {INCIDENT_CATALOG.map((g) => {
          const grade = best[g.id]
          return (
            <li key={g.id}>
              <Link
                to={`/incident/${g.id}`}
                className="press flex min-h-11 flex-col rounded-sm border border-line bg-raised p-3.5 text-left hover:border-mid"
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-code text-xs uppercase tracking-widest text-danger">{g.classLabel}</span>
                  <span className={`font-code text-xs font-bold ${grade ? gradeClass(grade) : 'text-mid'}`}>
                    {grade ?? 'Untried'}
                  </span>
                </span>
                <span className="mt-1 font-display text-lg font-bold text-hi">{g.title}</span>
                <span className="mt-1 font-ui text-sm leading-relaxed text-mid">{g.blurb}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </main>
  )
}

function directionalEffects(graph: IncidentGraph, state: IncidentState) {
  const effects = [
    { label: 'Retrieved coverage', start: graph.startMetrics.recallAtK, current: state.metrics.recallAtK, higherText: 'More coverage', lowerText: 'Less coverage', higherIsBetter: true },
    { label: 'Evidence support', start: graph.startMetrics.faithfulness, current: state.metrics.faithfulness, higherText: 'Stronger', lowerText: 'Weaker', higherIsBetter: true },
    { label: 'Response time', start: graph.startMetrics.latencyMs, current: state.metrics.latencyMs, higherText: 'Slower', lowerText: 'Faster', higherIsBetter: false },
    { label: 'Cost per 1,000 answers', start: graph.startMetrics.costUsdPer1k, current: state.metrics.costUsdPer1k, higherText: 'Higher', lowerText: 'Lower', higherIsBetter: false },
  ] as const

  return (
    <section aria-labelledby="incident-effects-title" className="mt-4 border-y border-line py-3">
      <h2 id="incident-effects-title" className="font-ui text-sm font-semibold text-hi">Illustrative effects</h2>
      <p className="mt-1 font-ui text-xs leading-relaxed text-mid">Directional changes in this simulation relative to its starting state; these are not measured service telemetry.</p>
      <dl className="mt-2 grid grid-cols-2 gap-x-4 sm:grid-cols-4">
        {effects.map(({ label, start, current, higherText, lowerText, higherIsBetter }) => {
          const unchanged = Math.abs(current - start) < 0.0001
          const improved = !unchanged && (current > start) === higherIsBetter
          const value = unchanged ? 'No change' : current > start ? higherText : lowerText
          const tone = unchanged ? 'text-mid' : improved ? 'text-evalmint' : 'text-danger'
          return (
            <div key={label} className="border-t border-line py-2">
              <dt className="font-ui text-xs leading-snug text-mid">{label}</dt>
              <dd className={`mt-1 font-ui text-sm font-semibold ${tone}`}>{value}</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

function Play({ graph }: { graph: IncidentGraph }) {
  const sound = useProgress((s) => s.settings.sound)
  const recordIncident = useProgress((s) => s.recordIncident)
  const [state, setState] = useState(() => startIncident(graph))
  const [selectionState, setSelectionState] = useState<IncidentSelectionState & { nodeId: string }>(() => ({
    ...resetIncidentSelection(),
    nodeId: graph.startId,
  }))
  const selectionRef = useRef(selectionState)
  const [hintTier, setHintTier] = useState<HintTier>(0)
  const [reportHistory, setReportHistory] = useState<{ nodeId: string; answer: string }[]>([])
  const posted = useRef(false)
  const completionFromKeyboard = useRef(false)

  const node = graph.nodes[state.nodeId]
  const over = isIncidentOver(graph, state)
  const verdict = node?.verdict
  const choices = useMemo(() => node?.choices ?? [], [node])
  const selection = selectionState.nodeId === state.nodeId
    ? selectionState
    : { ...resetIncidentSelection(), nodeId: state.nodeId }

  const selectChoice = useCallback((idx: number) => {
    if (over) return
    const current = selectionRef.current.nodeId === state.nodeId
      ? selectionRef.current
      : { ...resetIncidentSelection(), nodeId: state.nodeId }
    const next = selectIncidentChoice(current, idx, choices.length)
    const nextForNode = { ...next, nodeId: state.nodeId }
    selectionRef.current = nextForNode
    setSelectionState(nextForNode)
  }, [choices.length, over, state.nodeId])

  const applySelectedChoice = useCallback((fromKeyboard = false) => {
    if (over) return
    const current = selectionRef.current.nodeId === state.nodeId
      ? selectionRef.current
      : { ...resetIncidentSelection(), nodeId: state.nodeId }
    const applied = applyIncidentSelection(current, choices.length)
    const appliedForNode = { ...applied.selection, nodeId: state.nodeId }
    selectionRef.current = appliedForNode
    setSelectionState(appliedForNode)
    const choiceIndex = applied.choiceIndex
    if (choiceIndex === null) return

    const picked = choices[choiceIndex]
    if (!picked) return
    completionFromKeyboard.current = fromKeyboard
    setReportHistory((history) => [...history, { nodeId: state.nodeId, answer: picked.label }])
    if (sound) {
      try { sfx.tick() } catch { /* audio may fail */ }
    }
    setState((current) => applyChoice(graph, current, choiceIndex))
  }, [choices, graph, over, sound, state.nodeId])

  useEffect(() => {
    if (!over || !verdict || posted.current) return
    posted.current = true
    const xp = haircutXp(incidentXp(verdict.grade), hintTier)
    const correct = verdict.grade === 'A' || verdict.grade === 'S' ? Math.max(1, state.log.length) : verdict.grade === 'B' ? Math.max(1, Math.round(state.log.length / 2)) : 0
    try {
      recordIncident({ id: graph.id, grade: verdict.grade, xpEarned: xp, answers: state.log.length, correct })
      if (!completionFromKeyboard.current && (verdict.grade === 'A' || verdict.grade === 'S')) {
        try { burst(90) } catch { /* reduced motion */ }
      }
    } catch { /* progression must never crash play */ }
  }, [over, verdict, graph.id, recordIncident, state.log.length, hintTier])

  useEffect(() => {
    if (over) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return
      if (isHeldKey(e)) return
      const choiceIndex = incidentChoiceIndexFromKey(e.key, choices.length)
      if (choiceIndex !== null) {
        e.preventDefault()
        selectChoice(choiceIndex)
        return
      }
      if (e.key === 'Enter') {
        const target = e.target instanceof HTMLElement ? e.target : null
        const choiceButton = target?.closest<HTMLButtonElement>('[data-incident-choice]')
        if (choiceButton) {
          const focusedIndex = Number(choiceButton.dataset.incidentChoice)
          if (selectionRef.current.selectedIndex !== focusedIndex) return
        } else if (target?.closest('a, summary, input, textarea, select, [contenteditable="true"]')) {
          return
        } else if (target?.closest('button') && !target.closest('[data-incident-apply]')) {
          return
        }
        e.preventDefault()
        applySelectedChoice(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [applySelectedChoice, choices, over, selectChoice])

  if (!node) return null

  return (
    <main className="vignette relative mx-auto flex min-h-dvh max-w-3xl flex-col px-3 py-4 sm:px-4 sm:py-6">
      <div className="app-atmosphere" aria-hidden />
      <header className="flex items-center gap-2 font-code text-xs text-mid">
        <Link to="/incident" className="inline-flex min-h-11 items-center hover:text-hi">← Catalog</Link>
        <span className="ml-auto uppercase tracking-widest">Incident · {graph.classLabel}</span>
      </header>

      {directionalEffects(graph, state)}

      {!over ? (
        <>
          <section className="mt-5 rounded-sm border border-danger/40 bg-raised p-4 sm:p-5">
            <p className="font-ui text-xs font-semibold text-danger">Simulated incident · decision {state.log.length + 1}</p>
            <p className="mt-2 font-ui text-body leading-relaxed text-hi">{node.text}</p>
            {isOn('hints') && (
              <HintLadder
                hints={resolveHints(graph, INCIDENT_FALLBACK)}
                tier={hintTier}
                onTier={setHintTier}
              />
            )}
            <ReportLink id={`${graph.id}.${state.nodeId}`} worldId="incidents" depth="n/a" />
          </section>

          {state.log.length > 0 && (
            <details className="mt-3 rounded-sm border border-dashed border-line bg-base p-3">
              <summary className="press flex min-h-11 cursor-pointer select-none items-center font-ui text-sm font-semibold text-mid underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">Simulated incident log · {state.log.length} decisions</summary>
              <ol className="mt-2 grid gap-1.5">
                {state.log.map((line, i) => (
                  <li key={i} className="font-ui text-sm leading-relaxed text-mid">
                    <span className="text-hi">{String(i + 1).padStart(2, '0')}</span> · {line}
                    {reportHistory[i] && <ReportLink id={`${graph.id}.${reportHistory[i].nodeId}`} worldId="incidents" depth="n/a" answer={reportHistory[i].answer} />}
                  </li>
                ))}
              </ol>
            </details>
          )}

          <div className="mt-4 grid gap-2 pb-6" role="group" aria-label="Incident decisions">
            <p className="font-ui text-sm text-mid">Select a response, then apply it. Number keys select; Enter applies.</p>
            {choices.map((c, i) => (
              <button
                key={i}
                type="button"
                data-incident-choice={i}
                aria-pressed={selection.selectedIndex === i}
                onClick={() => selectChoice(i)}
                className={`press flex min-h-11 w-full items-center rounded-sm border p-3.5 text-left font-ui text-sm leading-snug text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval ${selection.selectedIndex === i ? 'border-retrieval bg-retrieval/10' : 'border-line bg-raised hover:border-mid'}`}
              >
                <span className="mr-3 font-code text-xs tabular-nums text-mid">{i + 1}</span>{c.label}
              </button>
            ))}
            <Button data-incident-apply onClick={(event) => applySelectedChoice(event.detail === 0)} disabled={selection.selectedIndex === null || selection.committed} className="mt-1 w-full">
              Apply selected response
            </Button>
          </div>
        </>
      ) : (
        <section className="mt-5 rounded-sm border border-line bg-raised p-6 text-center">
          {isOn('mascot') && <Raggy mood={verdict && verdict.grade !== 'C' ? 'correct' : 'think'} size={84} />}
          <p className="mt-3 font-ui text-sm font-semibold text-mid">Simulated incident closed</p>
          <p className={`font-display text-4xl font-extrabold ${verdict ? gradeClass(verdict.grade) : ''}`}>
            {verdict?.title}
          </p>
          <p className="mt-1 font-code text-sm text-mid">
            Grade <b className={verdict ? gradeClass(verdict.grade) : ''}>{verdict?.grade}</b>
          </p>
          <p className="mx-auto mt-3 max-w-md font-ui text-sm leading-relaxed text-mid">{verdict?.takeaway}</p>
          <ReportLink id={`${graph.id}.${state.nodeId}`} worldId="incidents" depth="n/a" />

          <details className="mx-auto mt-4 max-w-md rounded-sm border border-dashed border-line bg-base p-3 text-left" open>
            <summary className="press flex min-h-11 cursor-pointer select-none items-center font-ui text-sm font-semibold text-mid underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">Simulated incident timeline · {state.log.length} decisions</summary>
            <ol className="mt-2 grid gap-1.5">
              {state.log.map((line, i) => (
                <li key={i} className="font-ui text-sm leading-relaxed text-mid">
                  <span className="text-hi">{String(i + 1).padStart(2, '0')}</span> · {line}
                  {reportHistory[i] && <ReportLink id={`${graph.id}.${reportHistory[i].nodeId}`} worldId="incidents" depth="n/a" answer={reportHistory[i].answer} />}
                </li>
              ))}
            </ol>
          </details>

          <div className="mt-5 flex gap-2">
            <Button
              onClick={() => {
                posted.current = false
                completionFromKeyboard.current = false
                const resetSelection = { ...resetIncidentSelection(), nodeId: graph.startId }
                selectionRef.current = resetSelection
                setSelectionState(resetSelection)
                setHintTier(0)
                setState(startIncident(graph))
                setReportHistory([])
              }}
              className="flex-1"
            >
              Run it again
            </Button>
            <Link to="/incident" className="press flex min-h-11 flex-1 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 py-2.5 text-center font-ui text-sm font-bold text-on-accent">
              Catalog
            </Link>
          </div>
        </section>
      )}
    </main>
  )
}

/**
 * Production-incident catalog: picker at /incident, one graph at /incident/:id.
 */
export default function IncidentSim() {
  const { incidentId } = useParams()
  if (!incidentId) return <Picker />
  const graph = getIncident(incidentId)
  if (!graph) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-2xl place-items-center px-4 py-10">
        <div className="rounded-sm border border-line bg-raised p-6 text-center">
          <h1 className="font-display text-2xl font-extrabold">Unknown incident</h1>
          <Link to="/incident" className="press mt-5 inline-flex min-h-11 items-center justify-center rounded-sm border border-retrieval bg-retrieval px-4 font-ui text-sm font-bold text-on-accent">
            Catalog →
          </Link>
        </div>
      </main>
    )
  }
  return <Play key={graph.id} graph={graph} />
}
