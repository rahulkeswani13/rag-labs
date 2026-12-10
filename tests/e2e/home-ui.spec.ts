import { expect, test } from '@playwright/test'

const worldIds = [
  'rag-basics', 'chunking', 'embeddings', 'vector-search', 'hybrid-rrf', 'reranking',
  'query-rewrite', 'eval-metrics', 'faithfulness', 'context-eng', 'agentic-rag', 'production',
]

test('the globe leads into Start and then the learning path on desktop and mobile', async ({ page }) => {
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 360, height: 800 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto('/')

    const globe = page.getByRole('group', { name: /Spatial view of .* lesson and glossary embeddings/ })
    const start = page.getByRole('link', { name: 'Start Retrieval-Augmented Generation (RAG), Level 1' })
    const path = page.getByRole('region', { name: 'Learning path' })
    await expect(globe).toBeInViewport({ ratio: 1 })
    await expect(globe).toHaveCSS('touch-action', 'pan-y pinch-zoom')
    await expect(start).toBeVisible()
    await expect(path).toBeVisible()
    const [globeBox, startBox, pathBox] = await Promise.all([
      globe.boundingBox(), start.boundingBox(), path.boundingBox(),
    ])
    expect(globeBox!.y + globeBox!.height).toBeLessThan(startBox!.y)
    expect(startBox!.y + startBox!.height).toBeLessThan(pathBox!.y)
    expect(startBox!.y + startBox!.height).toBeLessThanOrEqual(viewport.height)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width)
  }
})

test('all twelve ordered camps remain open and follow the page scroll', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')

  const journey = page.getByRole('region', { name: 'Learning path' })
  const camps = journey.getByRole('list')
  const links = camps.getByRole('link')
  await expect(links).toHaveCount(worldIds.length)
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(800)

  for (const [index, worldId] of worldIds.entries()) {
    const camp = links.nth(index)
    await expect(camp).toHaveAttribute('href', `/world/${worldId}`)
    await camp.scrollIntoViewIfNeeded()
    await expect(camp).toBeInViewport({ ratio: 0.5 })
  }

  await links.last().click()
  await expect(page).toHaveURL(/\/world\/production$/)
  await expect(page.getByRole('heading', { name: 'Production RAG', level: 1 })).toBeVisible()
})

test('the explicit world gate explains and blocks unavailable camp navigation', async ({ page }) => {
  await page.goto('/?flags=worldGate')

  const journey = page.getByRole('region', { name: 'Learning path' })
  const fourthCamp = journey.getByRole('link', { name: /^Open World 4: Vector Search/ })
  await expect(fourthCamp).toHaveAttribute('aria-disabled', 'true')
  await expect(fourthCamp).toContainText('Clear at least one level in each of the first three worlds to open this world.')
  await fourthCamp.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/\?flags=worldGate$/)
})

test('tower highlights the eligible level with a truthful activity preview', async ({ page }) => {
  await page.goto('/world/rag-basics')

  const tower = page.getByRole('region', { name: 'Choose a level' })
  const firstLevel = tower.getByRole('listitem').first()
  await expect(firstLevel.getByRole('heading', { name: 'Level 1 Look first' })).toBeVisible()
  await expect(firstLevel).toContainText('Recommended next')
  await expect(firstLevel).toContainText('See how source text changes a factual reply.')
  await expect(firstLevel.getByRole('button', { name: 'Start' })).toBeEnabled()

  await page.goto('/world/query-rewrite')
  const queryTower = page.getByRole('region', { name: 'Choose a level' })
  const queryLevel = queryTower.getByRole('listitem').first()
  await expect(queryLevel.getByRole('heading', { name: 'Level 1 Rewrite query' })).toBeVisible()
  await expect(queryLevel).toContainText('Restate a question without changing what the user asked.')
  await expect(queryLevel).not.toContainText(/HyDE|bi-encoder/i)
})
