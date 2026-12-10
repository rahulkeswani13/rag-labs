import { expect, test, type ConsoleMessage } from '@playwright/test'
import { readFileSync } from 'node:fs'

interface GlobeCentroidData {
  worldId: string
  xyz: [number, number, number]
}

const globeData = JSON.parse(
  readFileSync(new URL('../../src/content/generated/globe.json', import.meta.url), 'utf8'),
) as { worldCentroids: GlobeCentroidData[] }

const worldIds = [
  'rag-basics', 'chunking', 'embeddings', 'vector-search', 'hybrid-rrf', 'reranking',
  'query-rewrite', 'eval-metrics', 'faithfulness', 'context-eng', 'agentic-rag', 'production',
]
const worldTitles = [
  'Retrieval-Augmented Generation (RAG)', 'Chunking', 'Embeddings', 'Vector Search',
  'Hybrid Search', 'Reranking', 'Query rewriting', 'Eval metrics', 'Faithfulness',
  'Context engineering', 'Agentic RAG', 'Production RAG',
]

test('globe markers keep their embedding centroids and the compact index reaches every world', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const globe = page.getByRole('group', { name: /Spatial view of .* lesson and glossary embeddings/ })
  const worldLinks = globe.getByRole('link', { name: /^Open world:/ })
  await expect(worldLinks).toHaveCount(12)

  // Reduced motion holds the initial 0.6 radian orientation so this checks
  // each marker against the generated source centroid rather than a redraw.
  for (let index = 0; index < worldIds.length; index += 1) {
    const centroid = globeData.worldCentroids.find((entry) => entry.worldId === worldIds[index])
    expect(centroid).toBeDefined()
    const world = globe.getByRole('link', { name: `Open world: ${worldTitles[index]}` })
    const marker = world.locator('circle').last()
    const cx = Number(await marker.getAttribute('cx'))
    const cy = Number(await marker.getAttribute('cy'))
    const cosine = Math.cos(0.6)
    const sine = Math.sin(0.6)
    const projectedX = centroid!.xyz[0] * cosine - centroid!.xyz[2] * sine

    expect(cx).toBeCloseTo(190 + projectedX * 150, 4)
    expect(cy).toBeCloseTo(190 - centroid!.xyz[1] * 150, 4)
  }

  await page.getByText('World index', { exact: true }).click()
  const index = page.getByRole('navigation', { name: 'World index' })
  await expect(index.getByRole('listitem')).toHaveCount(12)
  const queryWorld = index.getByRole('button', { name: /^Select Query rewriting;/ })
  await queryWorld.click()
  await expect(queryWorld).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('heading', { name: 'Query rewriting', level: 3 })).toBeVisible()

  const world = globe.getByRole('link', { name: 'Open world: Retrieval-Augmented Generation (RAG)' })
  await expect(world).toBeVisible()
  const hitTarget = await world.locator('circle[pointer-events="all"]').boundingBox()
  expect(hitTarget).not.toBeNull()
  expect(hitTarget!.width).toBeGreaterThanOrEqual(44)
  expect(hitTarget!.height).toBeGreaterThanOrEqual(44)
  await world.focus()
  await expect(world).toBeFocused()
  await page.keyboard.press('Enter')

  await expect(page).toHaveURL(/\/world\/rag-basics$/)
  await expect(page.getByRole('heading', { name: 'Retrieval-Augmented Generation (RAG)' })).toBeVisible()
})

test('the world index holds its layout and selects worlds only on activation', async ({ page }) => {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 360, height: 800 }]) {
    const svgErrors: string[] = []
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const recordSvgError = (message: ConsoleMessage) => {
      if (message.text().includes('<svg> attribute height')) svgErrors.push(message.text())
    }
    page.on('console', recordSvgError)
    await page.goto('/')
    await expect(page).toHaveTitle('RAG Labs — learn RAG by running it')
    await expect(page.getByRole('contentinfo')).toContainText('RAG Labs')
    await page.evaluate(() => document.fonts.ready)
    const wordmark = page.getByRole('link', { name: 'RAG Labs home' }).getByText('RAG Labs', { exact: true })
    expect.soft((await wordmark.boundingBox())?.width).toBeGreaterThan(44)

    await page.getByText('World index', { exact: true }).click()
    const index = page.getByRole('navigation', { name: 'World index' })
    await expect(index).toBeVisible()
    const positions = () => page.getByRole('main').evaluate((main) =>
      ['nav[aria-label="World index"]', 'section[aria-label="Continue learning"]'].map((selector) =>
        main.querySelector(selector)!.getBoundingClientRect().top + window.scrollY,
      ),
    )
    const originalPositions = await positions()
    const basics = index.getByRole('button', { name: /^Select Retrieval-Augmented Generation/ })
    const chunking = index.getByRole('button', { name: /^Select Chunking;/ })
    await chunking.hover()
    const neighboringButtons = await Promise.all([basics.boundingBox(), chunking.boundingBox()])
    const [first, second] = neighboringButtons
    await page.mouse.move((first!.x + first!.width + second!.x) / 2, second!.y + second!.height / 2)
    await expect.soft(basics).toHaveAttribute('aria-pressed', 'true', { timeout: 500 })
    expect.soft(await positions()).toEqual(originalPositions)

    await chunking.focus()
    await expect.soft(basics).toHaveAttribute('aria-pressed', 'true', { timeout: 500 })
    await page.keyboard.press('Enter')
    await expect(chunking).toHaveAttribute('aria-pressed', 'true')

    for (const title of worldTitles) {
      const button = index.getByRole('button', { name: `Select ${title}; 0 of 5 levels cleared`, exact: true })
      await button.click()
      await expect(page.getByRole('heading', { name: title, level: 3 })).toBeVisible()
      expect.soft(await positions(), title).toEqual(originalPositions)
    }
    expect.soft(svgErrors).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width)
    page.off('console', recordSvgError)
  }
})
