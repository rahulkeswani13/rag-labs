import { expect, test } from '@playwright/test'

test('incident catalog lists eight classes and a graph advances', async ({ page }) => {
  await page.goto('/incident')
  await expect(page.getByRole('heading', { name: /pick an incident/i })).toBeVisible()
  await expect(page.getByText('Stale index')).toBeVisible()
  await expect(page.getByText('ACL leak at retrieve')).toBeVisible()
  await expect(page.getByText('Cost / latency SLO')).toBeVisible()
  await page.getByRole('link', { name: /saturday pricing/i }).click()
  await expect(page.getByText(/PagerDuty/i)).toBeVisible()
  const firstResponse = page.getByRole('button', { name: /Read three sample answers/ })
  await firstResponse.click()
  await expect(firstResponse).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText(/09:12 Saturday/)).toBeVisible()
  await expect(page.getByText(/Confirmed: the index still serves/i)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Apply selected response' })).toBeEnabled()
  await page.getByRole('button', { name: 'Apply selected response' }).click()
  await expect(page.getByText(/Confirmed: the index still serves/i)).toBeVisible()
})

test('incident number keys select and Enter applies once, clearing selection for the next decision', async ({ page }) => {
  await page.goto('/incident/acl-leak')
  await expect(page.getByText(/Customer A’s copilot/i)).toBeVisible()
  await page.keyboard.press('1')
  const firstResponse = page.getByRole('button', { name: /Check whether ACL filters run at retrieve/ })
  await expect(firstResponse).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText(/Customer A’s copilot/i)).toBeVisible()
  await expect(page.getByText(/Shared index, prompt-only ACL/i)).toHaveCount(0)

  await page.keyboard.press('Enter')
  await expect(page.getByText(/Shared index, prompt-only ACL/i)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Apply selected response' })).toBeDisabled()
  await page.keyboard.press('Enter')
  await expect(page.getByText(/Shared index, prompt-only ACL/i)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Apply selected response' })).toBeDisabled()
})

test('an incident replay starts with no selected or committed response', async ({ page }) => {
  await page.goto('/incident/bad-chunk')
  await page.getByRole('button', { name: /Add “read the full policy”/ }).click()
  await page.getByRole('button', { name: 'Apply selected response' }).click()
  await expect(page.getByText('Prompted the gap', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Run it again', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Apply selected response' })).toBeDisabled()
  await expect(page.locator('[data-incident-choice][aria-pressed="true"]')).toHaveCount(0)
  await page.getByRole('button', { name: /Inspect chunk boundaries/ }).click()
  await expect(page.getByRole('button', { name: 'Apply selected response' })).toBeEnabled()
})

test('closing an incident using the keyboard keeps completion static', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/incident/acl-leak')
  for (const response of [
    /Check whether ACL filters run at retrieve/,
    /Retrieve-time tenant filter plus deny/,
    /Audit recent queries for cross-tenant hits/,
  ]) {
    await expect(page.getByRole('button', { name: response })).toBeVisible()
    await page.keyboard.press('1')
    await page.keyboard.press('Enter')
  }
  await expect(page.getByText('Simulated incident closed', { exact: true })).toBeVisible()
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('ragquest-progress') ?? '{}').state.progress.incidentBest['acl-leak'])).toBe('A')
  await expect(page.locator('body > div[style*="pointer-events: none"]')).toHaveCount(0)
})
