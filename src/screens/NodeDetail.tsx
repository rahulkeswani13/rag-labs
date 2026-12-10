import { Link, useNavigate, useParams } from 'react-router-dom'
import { isOn } from '../config/features'
import { getWorld } from '../content'
import { worldSummary, levelActivityPreview } from '../content/activity-previews'
import { hasLesson } from '../content/lessons'
import { useProgress } from '../game/state/progress'
import { depthUnlocked, levelTitle } from '../game/progression/tower'
import { Button } from '../design/primitives'
import { WorldEmblem } from '../design/visuals/WorldEmblem'

export default function NodeDetail() {
  const { worldId } = useParams()
  const navigate = useNavigate()
  const world = getWorld(worldId)
  const node = useProgress((state) => {
    const nodes = (state.nodes ?? {}) as Record<string, { depthsCleared: number[] } | undefined>
    return worldId ? nodes[`${worldId}-core`] : undefined
  })
  const lessonsSeen = useProgress((state) => {
    const seen = (state.lessonsSeen ?? {}) as Record<string, number[] | undefined>
    return worldId ? seen[`${worldId}-core`] : undefined
  })
  const rawCleared = node?.depthsCleared
  const depthsCleared = Array.isArray(rawCleared)
    ? [...new Set(rawCleared.filter((depth) => Number.isInteger(depth) && depth >= 1 && depth <= 5))]
    : []

  if (!world) {
    return (
      <main className="grid min-h-dvh place-items-center px-4">
        <p className="font-ui text-body text-mid">
          World not found. <Link to="/" className="text-retrieval underline underline-offset-4">Back to Home</Link>
        </p>
      </main>
    )
  }

  const recommendedDepth = ([1, 2, 3, 4, 5] as const).find((depth) =>
    !depthsCleared.includes(depth) && depthUnlocked(world.world.id, depth, depthsCleared),
  )
  const complete = depthsCleared.length === 5
  const hue = `var(--rq-${world.world.hue})`

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-5 sm:pt-8">
      <Link
        to="/"
        className="press inline-flex min-h-11 items-center gap-2 rounded-md px-2 font-ui text-sm text-mid hover:text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval"
      >
        <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="none">
          <path d="M13.5 8h-11m4 4-4-4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Home
      </Link>

      <header className="mt-3 grid gap-5 border-b border-line pb-6 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-end lg:gap-10">
        <div className="flex min-w-0 items-start gap-4">
          <span className="mt-1 grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line bg-raised" style={{ color: hue }}>
            <WorldEmblem worldId={world.world.id} className="h-7 w-7" />
          </span>
          <div className="min-w-0">
            <p className="font-code text-xs text-mid">World {String(world.world.order).padStart(2, '0')} of 12</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold leading-tight tracking-tight text-hi sm:text-4xl">
              {world.world.title}
            </h1>
            <p className="mt-2 max-w-2xl font-ui text-sm leading-relaxed text-mid sm:text-body">
              {worldSummary(world.world.id)}
            </p>
          </div>
        </div>

        <div className="lg:pb-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-ui text-sm font-semibold text-hi">Level progress</span>
            <span className="font-code text-xs tabular-nums text-mid">{depthsCleared.length} of 5 cleared</span>
          </div>
          <div
            role="progressbar"
            aria-label={`World level progress: ${depthsCleared.length} of 5 cleared`}
            aria-valuemin={0}
            aria-valuemax={5}
            aria-valuenow={depthsCleared.length}
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"
          >
            <span className="block h-full rounded-full bg-retrieval" style={{ width: `${(depthsCleared.length / 5) * 100}%` }} />
          </div>
          <p className="mt-2 font-ui text-sm text-mid">
            {complete ? 'All five levels are complete. Choose one to replay.' : `${5 - depthsCleared.length} ${5 - depthsCleared.length === 1 ? 'level remains' : 'levels remain'}.`}
          </p>
        </div>
      </header>

      <section aria-labelledby="depth-tower-title" className="mx-auto mt-7 max-w-5xl">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="depth-tower-title" className="font-display text-2xl font-bold tracking-tight text-hi sm:text-3xl">
              Choose a level
            </h2>
            <p className="mt-1 font-ui text-sm leading-relaxed text-mid sm:text-body">
              Each level adds one decision to the same topic.
            </p>
          </div>
          {complete && <span className="font-code text-xs font-semibold text-evalmint">World complete</span>}
        </div>

        <ol className="divide-y divide-line border-y border-line">
          {([1, 2, 3, 4, 5] as const).map((depth) => {
            const cleared = depthsCleared.includes(depth)
            const seen = (lessonsSeen ?? []).includes(depth)
            const unlocked = depthUnlocked(world.world.id, depth, depthsCleared)
            const recommended = depth === recommendedDepth
            const hasTeaching = hasLesson(world.world.id, depth)
            const stateLabel = cleared
              ? 'Cleared'
              : recommended
                ? 'Recommended next'
                : seen
                  ? 'Opened · not cleared'
                  : unlocked
                    ? 'Available'
                    : `Complete Level ${depth - 1} to open`

            return (
              <li key={depth} className={`relative grid gap-3 px-2 py-4 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-5 sm:px-4 ${recommended ? 'bg-retrieval/5' : ''}`}>
                <span
                  aria-hidden="true"
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border font-code text-sm font-bold tabular-nums ${cleared ? 'border-evalmint bg-evalmint text-on-accent' : recommended ? 'border-retrieval bg-retrieval text-on-accent' : 'border-line bg-base text-mid'}`}
                >
                  {cleared ? (
                    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                      <path d="m3 8.25 3.1 3.1L13 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : depth}
                </span>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <h3 className="font-display text-lg font-bold leading-tight text-hi sm:text-xl">
                      {levelTitle(world.world.id, depth)}
                    </h3>
                    <span className={`font-code text-xs font-semibold ${cleared ? 'text-evalmint' : recommended ? 'text-retrieval' : 'text-mid'}`}>
                      {stateLabel}
                    </span>
                  </div>
                  <p className="mt-1 max-w-3xl font-ui text-sm leading-relaxed text-mid sm:text-body">
                    {levelActivityPreview(world.world.id, depth)}
                  </p>
                  {!hasTeaching && <p className="mt-1 font-ui text-xs text-mid">This level goes straight to a scenario.</p>}
                </div>

                <div className="sm:justify-self-end">
                  <Button
                    variant={recommended ? 'primary' : 'ghost'}
                    disabled={!unlocked}
                    onClick={() => navigate(`/world/${world.world.id}/play/${depth}`)}
                    className="min-h-11 w-full font-ui text-sm sm:w-auto"
                  >
                    {cleared ? 'Re-play' : recommended ? seen ? 'Continue' : 'Start' : unlocked ? 'Play' : 'Unavailable'}
                  </Button>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      {isOn('boss') && (
        <section aria-labelledby="final-challenge-title" className="mx-auto mt-8 max-w-5xl">
          <h2 id="final-challenge-title" className="font-display text-xl font-bold text-hi">Final challenge</h2>
          <div className="mt-2 grid gap-x-6 divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <Link to={`/world/${world.world.id}/boss`} className="press flex min-h-16 items-center gap-3 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agentic">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-agentic/40 bg-agentic/10 font-code text-xs font-bold text-hi">01</span>
              <span className="min-w-0 flex-1">
                <span className="block font-ui text-sm font-semibold text-hi">Boss interview</span>
                <span className="block font-ui text-xs text-mid">10 timed questions</span>
              </span>
              <span aria-hidden="true" className="font-code text-mid">→</span>
            </Link>
            <Link to={`/world/${world.world.id}/rubric`} className="press flex min-h-16 items-center gap-3 py-3 sm:pl-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-base font-code text-xs font-bold text-mid">02</span>
              <span className="min-w-0 flex-1">
                <span className="block font-ui text-sm font-semibold text-hi">System design rubric</span>
                <span className="block font-ui text-xs text-mid">Five-point checklist and notes</span>
              </span>
              <span aria-hidden="true" className="font-code text-mid">→</span>
            </Link>
          </div>
        </section>
      )}
    </main>
  )
}
