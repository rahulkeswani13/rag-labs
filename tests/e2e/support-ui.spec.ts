import { expect, test } from '@playwright/test'

test('glossary search and topic filters stay in the URL', async ({ page }) => {
  await page.goto('/glossary')

  const search = page.getByRole('searchbox', { name: 'Search terms' })
  await search.fill('RAG')
  await expect.poll(() => page.evaluate(() => new URLSearchParams(location.search).get('q'))).toBe('RAG')

  await page.getByRole('button', { name: 'Retrieval-Augmented Generation (RAG)', exact: true }).click()
  await expect.poll(() => page.evaluate(() => Object.fromEntries(new URLSearchParams(location.search)))).toEqual({
    q: 'RAG',
    topic: 'rag-basics',
  })
  await expect(page.locator('#rag')).toBeVisible()
})

test('glossary hash links clear conflicting filters and expand the requested entry', async ({ page }) => {
  await page.goto('/glossary?q=BM25&topic=embeddings#bm25')

  await expect.poll(() => page.evaluate(() => location.search)).toBe('')
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#bm25')
  await expect(page.locator('#bm25')).toBeVisible()
  await expect(page.locator('#bm25-details')).toHaveJSProperty('open', true)
})
