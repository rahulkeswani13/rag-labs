import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page, type TestInfo } from '@playwright/test'
import { getLesson } from '../../src/content/lessons'
import { getLab } from '../../src/content/labs'
import { worldCatalog } from '../../src/content/world-catalog'
import { meetRealLab } from './param-helpers'
import { correctAnswerText, FIXED_TEST_DAY_KEY, freezeDailySeed } from './shuffle-helpers'

async function inspect(page: Page, info: TestInfo, name: string): Promise<void> {
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: document overflow`).toBe(true)
  const smallTargets = await page.locator('button, a, summary, input, select').evaluateAll((elements) => elements.flatMap((element) => {
    if (!(element instanceof HTMLElement) || element.closest('[hidden], [aria-hidden="true"]')) return []
    const target = element instanceof HTMLInputElement && ['radio', 'checkbox'].includes(element.type)
      ? element.closest('label') ?? element.labels?.[0] ?? element : element
    const rect = target.getBoundingClientRect()
    if (!rect.width || !rect.height || !target.checkVisibility({ checkVisibilityCSS: true })) return []
    return rect.width < 43.5 || rect.height < 43.5
      ? [{ text: target.textContent?.trim().slice(0, 70), width: rect.width, height: rect.height }] : []
  }))
  expect(smallTargets, `${name}: 44px controls`).toEqual([])
  const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(audit.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), `${name}: accessibility`).toEqual([])
  await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true })
}

for (const theme of ['dark', 'light'] as const) {
test(`every teaching level keeps diagrams readable and within a 360px document in ${theme}`, async ({ page }) => {
  test.setTimeout(300_000)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
  for (const { world } of worldCatalog) {
    for (let depth = 1; depth <= 5; depth++) {
      await page.goto(`/world/${world.id}/play/${depth}`)
      for (const panel of getLesson(world.id, depth)!.panels) {
        await expect(page.getByRole('heading', { name: panel.title, exact: true })).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${world.id} ${depth}: ${panel.title}`).toBe(true)
        const smallText = await page.getByRole('region', { name: /^Explanation/ }).filter({ visible: true }).locator('p, span').evaluateAll((elements) => elements.filter((element) => {
          const rect = element.getBoundingClientRect()
          return rect.width > 0 && rect.height > 0 && element.checkVisibility({ checkVisibilityCSS: true }) && element.textContent?.trim() && parseFloat(getComputedStyle(element).fontSize) < 12
        }).map((element) => element.textContent?.trim().slice(0, 80)))
        expect(smallText, `${world.id} ${depth}: readable annotations`).toEqual([])
        const contrast = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze()
        expect.soft(contrast.violations.map(({ nodes }) => nodes.map((node) => node.target)), `${theme} ${world.id} ${depth}: ${panel.title} contrast`).toEqual([])
        await page.getByRole('button', { name: /^(Continue →|To the lab →)$/ }).click()
      }
    }
  }
})
}

async function openLab(page: Page, world: string, depth: number): Promise<void> {
  await page.goto(`/world/${world}/play/${depth}`)
  for (const panel of getLesson(world, depth)!.panels) {
    await expect(page.getByText(panel.title, { exact: true })).toBeVisible()
    await page.getByRole('button', { name: /^(Continue →|To the lab →)$/ }).click()
  }
  const start = page.getByRole('button', { name: 'Start the lab', exact: true })
  if (await start.isVisible()) await start.click()
  await expect(page.getByRole('heading', { name: getLab(world, depth)!.title, exact: true })).toBeVisible()
}

const labs = [
  ['rag-basics', 1], ['reranking', 1],
  ['rag-basics', 2], ['chunking', 1], ['embeddings', 1], ['embeddings', 2],
  ['vector-search', 1], ['reranking', 2], ['context-eng', 1], ['production', 2],
  ['reranking', 5], ['vector-search', 2], ['faithfulness', 2],
  ['query-rewrite', 4], ['eval-metrics', 3], ['context-eng', 2],
  ['embeddings', 5],
] as const

for (const theme of ['dark', 'light'] as const) {
  for (const mobile of [false, true]) {
    test(`UI acceptance in ${theme} at ${mobile ? '360px' : 'desktop'}`, async ({ page }, info) => {
      test.setTimeout(240_000)
      await page.setViewportSize(mobile ? { width: 360, height: 800 } : { width: 1280, height: 720 })
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await freezeDailySeed(page)
      await page.goto('/')
      await expect(page.getByRole('heading', { name: /Learn retrieval-augmented generation/ })).toBeVisible()
      await inspect(page, info, 'home')
      await page.screenshot({ path: info.outputPath('home-first-screen.png') })
      await page.goto('/world/rag-basics')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await inspect(page, info, 'tower')
      await page.goto('/world/rag-basics/play/1')
      await expect(page.getByRole('navigation', { name: 'Level activities' })).toBeVisible()
      await inspect(page, info, 'teach')

      for (const [world, depth] of labs) {
        await openLab(page, world, depth)
        await expect(page.getByText(/Loading the (matching corpus result|actual demonstration artifacts)…/)).toHaveCount(0)
        await inspect(page, info, `${world}-${depth}-lab`)
      }

      await openLab(page, 'rag-basics', 1)
      await meetRealLab(page, 'rag-basics', 1)
      await page.getByRole('button', { name: 'Continue →', exact: true }).click()
      for (const suffix of ['s1', 'q1', 'q2']) {
        await page.getByRole('button', { name: correctAnswerText(`rag-basics.d1.${suffix}`), exact: true }).click()
        await page.getByRole('button', { name: 'Ship', exact: true }).click()
        await page.getByRole('button', { name: /^(Next →|See results)$/ }).click()
      }
      await expect(page.getByRole('region', { name: 'Level results' })).toBeVisible()
      await inspect(page, info, 'completion')

      await page.goto('/glossary?q=RAG')
      await expect(page.getByRole('searchbox', { name: 'Search terms' })).toBeVisible()
      await inspect(page, info, 'glossary')
      await page.goto('/case-study/x-feed')
      await expect(page.getByRole('heading', { name: 'Tune a synthetic mini-feed', exact: true })).toBeVisible()
      await expect(page.getByRole('combobox', { name: 'Viewer persona', exact: true })).toBeVisible()
      await inspect(page, info, 'x-case-study')
      await page.goto('/incident/acl-leak')
      await expect(page.getByText(/Customer A’s copilot/)).toBeVisible()
      await inspect(page, info, 'incident')

      await page.evaluate((dayKey) => {
        const saved = JSON.parse(localStorage.getItem('ragquest-progress')!)
        saved.state.progress.misses = [{ itemId: 'rag-basics.d1.q1', tag: 'ui-check', due: dayKey, created: dayKey, box: 1 }]
        localStorage.setItem('ragquest-progress', JSON.stringify(saved))
      }, FIXED_TEST_DAY_KEY)
      await page.goto('/review')
      await expect(page.getByText('Review interval: box 1 of 5', { exact: true })).toBeVisible()
      await inspect(page, info, 'review')
    })
  }
}
