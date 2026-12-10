import { useState } from 'react'
import { Link } from 'react-router-dom'
import { worldCatalog as worlds } from '../content/world-catalog'
import globeData from '../content/generated/globe.json'
import { worldActivityPreview } from '../content/activity-previews'
import { dueCount, GATE_WORLD_IDS, hasClearedAnyDepth } from '../game/engine/today'
import { dayKey } from '../game/progression/streaks'
import { useProgress } from '../game/state/progress'
import { isOn } from '../config/features'
import { MountainJourney } from '../design/visuals/MountainJourney'
import { VectorGlobe, type GlobePoint, type GlobeWorldCentroid } from '../design/visuals/VectorGlobe'
import { WorldEmblem } from '../design/visuals/WorldEmblem'

interface NextLevel {
  worldId: string
  depth: number
}

function clearedDepths(depths: number[] | undefined): number[] {
  return Array.isArray(depths)
    ? [...new Set(depths.filter((depth) => Number.isInteger(depth) && depth >= 1 && depth <= 5))]
    : []
}

function countCleared(depths: number[] | undefined): number {
  return clearedDepths(depths).length
}

function findNextLevel(
  nodes: Record<string, { depthsCleared: number[] }>,
  worldGateOn: boolean,
  gateOpen: boolean,
): NextLevel | null {
  for (const entry of worlds) {
    if (worldGateOn && !gateOpen && entry.world.order > 3) continue

    const completed = new Set(clearedDepths(nodes[entry.world.id + '-core']?.depthsCleared))
    for (let depth = 1; depth <= 5; depth++) {
      if (!completed.has(depth)) return { worldId: entry.world.id, depth }
    }
  }

  return null
}

export default function Map() {
  const nodes = useProgress((state) => state.nodes) ?? {}
  const misses = useProgress((state) => state.misses) ?? []
  const xFeedShipped = useProgress((state) => state.xFeedShipped)
  const [selectedWorldId, setSelectedWorldId] = useState<string | null>(null)
  const nodeRecord = nodes as Record<string, { depthsCleared: number[] }>
  const worldGateOn = isOn('worldGate')
  const worldGateOpen = GATE_WORLD_IDS.every(
    (worldId) => countCleared(nodeRecord[worldId + '-core']?.depthsCleared) > 0,
  )
  const firstRun = !hasClearedAnyDepth(nodes)
  const next = findNextLevel(nodeRecord, worldGateOn, worldGateOpen)
  const nextWorld = next ? worlds.find((entry) => entry.world.id === next.worldId) : undefined
  const due = dueCount(misses, dayKey(new Date()))
  const dailyOn = isOn('daily')
  const caseStudyOn = isOn('xCaseStudy')
  const currentWorldId = next?.worldId
  const lockReason = 'Clear at least one level in each of the first three worlds to open this world.'
  const lockedWorldIds = worldGateOn && !worldGateOpen
    ? worlds.filter((entry) => entry.world.order > 3).map((entry) => entry.world.id)
    : []
  const selectedId = selectedWorldId ?? currentWorldId ?? worlds[0]?.world.id
  const selectedWorld = worlds.find((entry) => entry.world.id === selectedId)
  const selectedWorldLocked = selectedWorld ? lockedWorldIds.includes(selectedWorld.world.id) : false
  const nextPath = next && `/world/${next.worldId}/play/${next.depth}`
  const completedLevels = worlds.reduce(
    (total, entry) => total + countCleared(nodeRecord[entry.world.id + '-core']?.depthsCleared),
    0,
  )
  const camps = worlds.map((entry) => ({
    id: entry.world.id,
    order: entry.world.order,
    title: entry.world.title,
    hue: `var(--rq-${entry.world.hue})`,
    preview: worldActivityPreview(entry.world.id),
    cleared: countCleared(nodeRecord[entry.world.id + '-core']?.depthsCleared),
    current: currentWorldId === entry.world.id,
    locked: lockedWorldIds.includes(entry.world.id),
    lockReason,
    href: `/world/${entry.world.id}`,
  }))
  const globeLabels = worlds.map((entry) => entry.world.title)
  const globeIds = worlds.map((entry) => entry.world.id)
  const globeColors = worlds.map((entry) => `var(--rq-${entry.world.hue})`)
  const globeWeights = worlds.map((entry) => countCleared(nodeRecord[entry.world.id + '-core']?.depthsCleared) / 5)

  return (
    <main className="min-h-dvh">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:pt-8">
        <header className="mx-auto max-w-5xl text-center">
          <h1 className="font-display text-[clamp(1.65rem,4vw,2.5rem)] font-extrabold leading-[1.08] tracking-tight text-hi">
            Learn retrieval-augmented generation by running it.
          </h1>
        </header>

        <section aria-labelledby="concept-explorer-title" className="mx-auto mt-3 w-full max-w-4xl">
          <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-8">
            <figure className="flex flex-col items-center">
              <div className="w-[min(86vw,400px)] [&>svg]:h-auto [&>svg]:w-full">
                <VectorGlobe
                  points={globeData.points as GlobePoint[]}
                  worldCentroids={globeData.worldCentroids as GlobeWorldCentroid[]}
                  labels={globeLabels}
                  colors={globeColors}
                  weights={globeWeights}
                  ids={globeIds}
                  unavailableWorldIds={lockedWorldIds}
                  unavailableReason={lockReason}
                  selectedWorldId={selectedId}
                  onWorldFocus={setSelectedWorldId}
                  size={400}
                />
              </div>
            </figure>

            <div className="min-w-0">
              <h2 id="concept-explorer-title" className="font-display text-xl font-bold tracking-tight text-hi sm:text-2xl">
                Explore the concepts
              </h2>
              <p className="mt-1 max-w-sm text-sm leading-relaxed text-mid sm:text-body">
                Drag the globe to see which RAG topics are close together, or select a world to explore.
              </p>

              <details className="mt-2 border-y border-line">
                <summary className="press min-h-11 cursor-pointer py-3 text-sm font-semibold text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">
                  World index
                </summary>
                <div className="pb-3 pt-1">
                  <p className="mb-3 text-xs leading-relaxed text-mid">
                    The globe maps lessons and glossary terms by similarity. Fainter points sit toward the back.
                  </p>
                  {selectedWorld && (
                    <div className="mb-4 flex flex-col items-start gap-3 border-b border-line pb-4 sm:flex-row sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-1 shrink-0" style={{ color: `var(--rq-${selectedWorld.world.hue})` }}>
                          <WorldEmblem worldId={selectedWorld.world.id} />
                        </span>
                        <div className="min-w-0">
                          <p className="font-code text-xs text-mid">Selected world</p>
                          {/* All previews share a grid cell so the longest reserves the space. */}
                          <div className="grid" aria-live="polite">
                            {camps.map((camp) => (
                              <div
                                key={camp.id}
                                aria-hidden={camp.id !== selectedId || undefined}
                                className={`col-start-1 row-start-1 ${camp.id === selectedId ? '' : 'invisible'}`}
                              >
                                <h3 className="mt-0.5 font-display text-lg font-bold leading-tight text-hi">
                                  {camp.title}
                                </h3>
                                <p className="mt-1 font-ui text-sm leading-snug text-mid">{camp.preview}</p>
                                {camp.locked && <p className="mt-1 font-ui text-sm leading-snug text-mid">{lockReason}</p>}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      <Link
                        to={`/world/${selectedWorld.world.id}`}
                        aria-disabled={selectedWorldLocked || undefined}
                        onClick={(event) => {
                          if (selectedWorldLocked) event.preventDefault()
                        }}
                        className={`press inline-flex min-h-11 w-28 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-line px-2 font-ui text-sm font-semibold text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval ${selectedWorldLocked ? 'cursor-not-allowed opacity-70' : 'hover:border-retrieval'}`}
                      >
                        {selectedWorldLocked ? 'Locked' : 'Open world'}
                        <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                          <path d="M2.5 8h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    </div>
                  )}

                  <nav aria-label="World index">
                    <ol className="grid grid-cols-2 gap-x-2 gap-y-1">
                      {worlds.map((entry) => {
                        const hue = `var(--rq-${entry.world.hue})`
                        const selected = selectedId === entry.world.id
                        const cleared = countCleared(nodeRecord[entry.world.id + '-core']?.depthsCleared)
                        return (
                          <li key={entry.world.id}>
                            <button
                              type="button"
                              aria-pressed={selected}
                              aria-label={`Select ${entry.world.title}; ${cleared} of 5 levels cleared`}
                              onClick={() => setSelectedWorldId(entry.world.id)}
                              className={`press flex min-h-11 w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left font-ui text-sm leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval ${selected ? 'bg-raised text-hi' : 'border-transparent text-mid hover:border-line hover:bg-raised/55 hover:text-hi'}`}
                              style={selected ? { borderColor: hue } : undefined}
                            >
                              <span className="shrink-0" style={{ color: hue }}>
                                <WorldEmblem worldId={entry.world.id} className="h-4 w-4" />
                              </span>
                              <span className="min-w-0 flex-1 line-clamp-2">{entry.world.title}</span>
                              <span className="shrink-0 font-code text-xs tabular-nums text-mid">{cleared}/5</span>
                            </button>
                          </li>
                        )
                      })}
                    </ol>
                  </nav>
                </div>
              </details>
            </div>
          </div>
        </section>

        <section aria-label="Continue learning" className="mx-auto mt-5 w-full max-w-2xl">
          {next && nextWorld && nextPath ? (
            <Link
              to={nextPath}
              aria-label={firstRun
                ? `Start ${nextWorld.world.title}, Level ${next.depth}`
                : `Continue to ${nextWorld.world.title}, Level ${next.depth}`}
              className="press flex min-h-24 items-center justify-between gap-4 rounded-xl border border-retrieval/60 bg-raised/90 px-4 py-3 text-left shadow-lg shadow-retrieval/5 hover:border-retrieval focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval sm:px-5"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="hidden h-12 w-12 shrink-0 place-items-center rounded-full border border-retrieval/40 bg-base text-retrieval sm:grid">
                  <WorldEmblem worldId={nextWorld.world.id} />
                </span>
                <span className="min-w-0">
                  <span className="block font-code text-xs text-mid">
                    {firstRun ? 'Start here · Level 1' : `Continue · Level ${next.depth}`}
                  </span>
                  <span className="mt-0.5 block line-clamp-2 font-display text-lg font-bold leading-tight text-hi sm:text-xl">
                    {nextWorld.world.title}
                  </span>
                  <span className="mt-1 hidden font-ui text-sm leading-snug text-mid sm:block">
                    {worldActivityPreview(nextWorld.world.id)}
                  </span>
                </span>
              </span>
              <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-retrieval px-4 font-ui text-sm font-semibold text-on-accent">
                {firstRun ? 'Start' : 'Continue'}
                <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                  <path d="M2.5 8h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
          ) : (
            <Link
              to="/world/rag-basics"
              className="press flex min-h-24 items-center justify-between gap-4 rounded-xl border border-evalmint/50 bg-raised/90 px-4 py-3 text-left hover:border-evalmint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-evalmint sm:px-5"
            >
              <span>
                <span className="block font-code text-xs text-evalmint">All {completedLevels} levels cleared</span>
                <span className="mt-1 block font-display text-lg font-bold text-hi">Choose a world to revisit</span>
              </span>
              <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-evalmint px-4 font-ui text-sm font-semibold text-on-accent">
                Explore
                <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                  <path d="M2.5 8h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
          )}

          {(due > 0 || dailyOn) && (
            <div className="mt-2 flex flex-wrap gap-2">
              {due > 0 && (
                <Link
                  to="/review"
                  aria-label={`Review ${due} due items`}
                  className="press inline-flex min-h-11 items-center justify-center rounded-lg border border-line bg-base/80 px-4 font-ui text-sm text-hi hover:border-generation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-generation"
                >
                  Review {due} due
                </Link>
              )}
              {dailyOn && (
                <Link
                  to="/daily"
                  className="press inline-flex min-h-11 items-center justify-center rounded-lg border border-line bg-base/80 px-4 font-ui text-sm text-hi hover:border-generation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-generation"
                >
                  Daily challenge
                </Link>
              )}
            </div>
          )}
        </section>

        <MountainJourney camps={camps} />

        {caseStudyOn && (
          <p className="mx-auto mt-10 max-w-3xl text-center">
            <Link
              to="/case-study/x-feed"
              className="press inline-flex min-h-11 items-center gap-2 px-3 font-ui text-sm font-semibold text-retrieval underline decoration-line underline-offset-4 hover:decoration-retrieval focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval"
            >
              In the wild: how X&apos;s feed retrieves
              <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                <path d="M3.5 12.5 12 4m-6.5 0H12v6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            {xFeedShipped.length > 0 && (
              <span className="mt-1 block font-code text-xs text-evalmint">
                {xFeedShipped.length} of 3 viewer feeds completed
              </span>
            )}
          </p>
        )}
      </div>
    </main>
  )
}
