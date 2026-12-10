import { GATE_WORLD_IDS, type TodayNodes, type TodayWorld } from '../engine/today'
import { depthUnlocked } from './tower'

export interface NextLearningLevel { worldId: string; depth: number }

/** Continue locally, then through curriculum order, without inventing unlocks. */
export function nextLearningLevel(
  nodes: TodayNodes,
  worlds: readonly TodayWorld[],
  options: { fromWorldId?: string; worldGateOn?: boolean } = {},
): NextLearningLevel | null {
  const ordered = [...worlds].sort((left, right) => left.order - right.order)
  const start = Math.max(0, ordered.findIndex((world) => world.id === options.fromWorldId))
  const candidates = [...ordered.slice(start), ...ordered.slice(0, start)]
  const gateOpen = GATE_WORLD_IDS.every((id) => (nodes[`${id}-core`]?.depthsCleared ?? []).some((level) => Number.isInteger(level) && level >= 1 && level <= 5))
  for (const world of candidates) {
    if (options.worldGateOn && !gateOpen && world.order > 3) continue
    const cleared = nodes[`${world.id}-core`]?.depthsCleared ?? []
    for (let depth = 1; depth <= 5; depth++) {
      if (!cleared.includes(depth) && depthUnlocked(world.id, depth, cleared)) return { worldId: world.id, depth }
    }
  }
  return null
}
