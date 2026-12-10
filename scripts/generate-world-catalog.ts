import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { worldMetaSchema } from '../src/content/schema'

const worldsDir = join(import.meta.dirname!, '..', 'src', 'content', 'worlds')
const catalogPath = join(import.meta.dirname!, '..', 'src', 'content', 'world-catalog.ts')
const checkOnly = process.argv.includes('--check')

const metadata = readdirSync(worldsDir)
  .filter((file) => file.endsWith('.json'))
  .map((file) => {
    const raw: unknown = JSON.parse(readFileSync(join(worldsDir, file), 'utf8'))
    if (!raw || typeof raw !== 'object' || !('world' in raw)) {
      throw new Error(`${file} does not contain world metadata`)
    }
    return worldMetaSchema.parse(raw.world)
  })
  .sort((left, right) => left.order - right.order)

const entries = metadata.map((world) => ({ world }))
const generated = [
  "import type { WorldMeta } from './schema'",
  '',
  'export interface WorldCatalogEntry {',
  '  world: WorldMeta',
  '}',
  '',
  '/** Lightweight world identity metadata for screens that do not need lesson content. */',
  `export const worldCatalog = ${JSON.stringify(entries, null, 2)} satisfies readonly WorldCatalogEntry[]`,
  '',
].join('\n')

const current = readFileSync(catalogPath, 'utf8')
if (checkOnly) {
  if (current !== generated) {
    throw new Error('world-catalog.ts is stale; run node --import tsx scripts/generate-world-catalog.ts')
  }
} else if (current !== generated) {
  writeFileSync(catalogPath, generated)
}
