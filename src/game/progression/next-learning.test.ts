import { describe, expect, it } from 'vitest'
import { nextLearningLevel } from './next-learning'

const worlds = [
  { id: 'rag-basics', order: 1 }, { id: 'chunking', order: 2 },
  { id: 'embeddings', order: 3 }, { id: 'vector-search', order: 4 },
]
const full = { depthsCleared: [1, 2, 3, 4, 5] }

describe('next learning destination', () => {
  it('continues the current world at its first eligible uncleared level', () => {
    expect(nextLearningLevel({ 'rag-basics-core': { depthsCleared: [2, 3] } }, worlds)).toEqual({ worldId: 'rag-basics', depth: 1 })
    expect(nextLearningLevel({ 'chunking-core': { depthsCleared: [1, 2] } }, worlds, { fromWorldId: 'chunking' })).toEqual({ worldId: 'chunking', depth: 3 })
  })
  it('skips complete worlds and respects progress in the next world', () => {
    expect(nextLearningLevel({ 'rag-basics-core': full, 'chunking-core': full, 'embeddings-core': { depthsCleared: [1] } }, worlds)).toEqual({ worldId: 'embeddings', depth: 2 })
  })
  it('preserves the optional world gate and leaves launch worlds accessible', () => {
    const nodes = { 'rag-basics-core': full, 'chunking-core': full }
    expect(nextLearningLevel(nodes, worlds, { fromWorldId: 'vector-search' })).toEqual({ worldId: 'vector-search', depth: 1 })
    expect(nextLearningLevel(nodes, worlds, { fromWorldId: 'vector-search', worldGateOn: true })).toEqual({ worldId: 'embeddings', depth: 1 })
    expect(nextLearningLevel({ ...nodes, 'embeddings-core': { depthsCleared: [1] } }, worlds, { fromWorldId: 'vector-search', worldGateOn: true })).toEqual({ worldId: 'vector-search', depth: 1 })
  })
  it('returns no next destination only when every accessible world is complete', () => {
    expect(nextLearningLevel(Object.fromEntries(worlds.map((world) => [`${world.id}-core`, full])), worlds)).toBeNull()
    expect(nextLearningLevel({}, [])).toBeNull()
  })
})
