import { expect, test, type Page } from '@playwright/test'
import { getLab } from '../../src/content/labs'
import { getLesson } from '../../src/content/lessons'
import { chooseLabOption, meetRealLab } from './param-helpers'
import { correctAnswerText, freezeDailySeed, scenarioOption, itemPrompt } from './shuffle-helpers'

async function openLab(page: Page, world = 'rag-basics', depth = 1): Promise<void> {
  await page.goto(`/world/${world}/play/${depth}`)
  for (const panel of getLesson(world, depth)!.panels) {
    await expect(page.getByText(panel.title, { exact: true })).toBeVisible()
    await page.getByRole('button', { name: /^(Continue →|To the lab →)$/ }).click()
  }
  const start = page.getByRole('button', { name: 'Start the lab', exact: true })
  if (await start.isVisible()) await start.click()
}

test('step trail preserves drafts, wrong feedback and completed work without duplicate awards', async ({ page }) => {
  await freezeDailySeed(page)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/world/rag-basics/play/1')
  const trail = page.getByRole('navigation', { name: 'Level activities' })
  await expect(trail.getByRole('button')).toHaveCount(6)
  await expect(trail.getByRole('button', { name: /^Scenario,/ })).toBeDisabled()
  await expect(page.getByText('Explanation 1 · Step 1 of 6 · 5 steps after this', { exact: true })).toBeVisible()
  for (const panel of getLesson('rag-basics', 1)!.panels) {
    await expect(page.getByText(panel.title, { exact: true })).toBeVisible()
    await page.getByRole('button', { name: /^(Continue →|To the lab →)$/ }).click()
  }
  await meetRealLab(page, 'rag-basics', 1)
  await page.getByRole('button', { name: 'Continue →', exact: true }).click()
  const wrong = scenarioOption('rag-basics.d1.s1', false)
  const option = page.getByRole('button', { name: wrong.label, exact: true })
  await option.click()
  await trail.getByRole('button', { name: /^Explanation 1,/ }).press('Enter')
  await expect(page.getByText('Explanation 1 · Step 1 of 6 · 5 steps after this', { exact: true })).toBeVisible()
  await trail.getByRole('button', { name: /^Scenario,/ }).press('Space')
  await expect(option).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Ship', exact: true })).toBeEnabled()
  await page.getByRole('button', { name: 'Ship', exact: true }).click()
  await expect(option).toBeDisabled()
  const evidence = page.getByText(wrong.evidence!.consequence, { exact: true })
  await expect(evidence).toBeVisible()
  await trail.getByRole('button', { name: /^Lab,/ }).click()
  await expect(page.getByText('Demonstration complete.', { exact: true })).toBeVisible()
  await trail.getByRole('button', { name: /^Scenario,/ }).click()
  await expect(option).toHaveAttribute('aria-pressed', 'true')
  await expect(evidence).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ship', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Next →', exact: true }).click()
  const quizAnswer = page.getByRole('button', { name: correctAnswerText('rag-basics.d1.q1'), exact: true })
  await quizAnswer.click()
  const definitions = page.getByRole('region', { name: 'Quiz 1', exact: true }).locator('summary').first()
  if (await definitions.isVisible()) {
    await definitions.press('Enter')
    await expect(page.getByRole('button', { name: 'Ship', exact: true })).toBeVisible()
    await expect(quizAnswer).toBeEnabled()
  }
  await trail.getByRole('button', { name: /^Explanation 2,/ }).click()
  await trail.getByRole('button', { name: /^Quiz 1,/ }).click()
  await expect(quizAnswer).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Ship', exact: true }).click()
  await page.getByRole('button', { name: 'Next →', exact: true }).click()
  await expect(trail.getByRole('button', { name: /^Quiz 2,/ })).toHaveAttribute('aria-current', 'step')
  await expect(trail.getByRole('button', { name: /^Quiz 2,/ })).toHaveAccessibleName('Quiz 2, current')
  await page.getByRole('button', { name: correctAnswerText('rag-basics.d1.q2'), exact: true }).click()
  await page.getByRole('button', { name: 'Ship', exact: true }).click()
  await page.getByRole('button', { name: 'See results', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Level results' })).toBeVisible()
  const before = await page.evaluate(() => localStorage.getItem('ragquest-progress'))
  for (const name of ['Scenario', 'Quiz 1', 'Quiz 2']) {
    await trail.getByRole('button', { name: new RegExp(`^${name},`) }).click()
    await expect(page.getByRole('button', { name: 'Ship', exact: true })).toHaveCount(0)
  }
  await expect(page.getByRole('heading', { name: itemPrompt('rag-basics.d1.q2'), exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'See results', exact: true }).click()
  expect(await page.evaluate(() => localStorage.getItem('ragquest-progress'))).toBe(before)
  await page.reload()
  await expect(trail.getByRole('button', { name: /^Scenario,/ })).toBeDisabled()
  expect(await page.getByText('Correct answer', { exact: true }).count()).toBe(0)
})

test('a partly configured lab survives review and cannot open a gated scenario', async ({ page }) => {
  await openLab(page, 'chunking', 3)
  const lab = getLab('chunking', 3)!
  const control = lab.controls[0]!
  await chooseLabOption(page, control.label, 1)
  const input = page.getByRole('radiogroup', { name: control.label, exact: true }).getByRole('radio').nth(1)
  await expect(input).toBeChecked()
  const trail = page.getByRole('navigation', { name: 'Level activities' })
  await expect(trail.getByRole('button', { name: /^Scenario,/ })).toBeDisabled()
  await trail.getByRole('button', { name: /^Explanation 1,/ }).click()
  await trail.getByRole('button', { name: /^Lab,/ }).click()
  await expect(input).toBeChecked()
  await expect(trail.getByRole('button', { name: /^Scenario,/ })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Ship', exact: true })).toBeDisabled()
})
