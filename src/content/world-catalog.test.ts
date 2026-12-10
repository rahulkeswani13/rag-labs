import { describe, expect, it } from 'vitest'
import { worlds } from './index'
import { worldCatalog } from './world-catalog'

describe('world metadata catalog', () => {
  it('matches the curriculum metadata used by content loading', () => {
    expect(worldCatalog.map(({ world }) => world)).toEqual(worlds.map(({ world }) => world))
  })
})
