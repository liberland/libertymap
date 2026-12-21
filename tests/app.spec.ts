import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  // Static build must not call any third-party host at runtime.
  page.on('request', (r) => { const u = new URL(r.url()); if (u.hostname !== 'localhost') errors.push(`external request ${r.url()}`) })
  ;(page as unknown as { _errs: string[] })._errs = errors
})
test.afterEach(async ({ page }) => {
  expect((page as unknown as { _errs: string[] })._errs).toEqual([])
})

test('serves from /libertymap/ with globe, legend, countdown and images', async ({ page }) => {
  const res = await page.goto('./?lang=en')
  expect(res!.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('How long do you work for the state?')
  await expect(page.getByTestId('countdown-band')).toContainText('18–22 January 2027')
  await expect(page.getByTestId('countdown-big')).toBeVisible()
  expect(await page.locator('svg.globe path.land').count()).toBeGreaterThan(150)
  await expect(page.getByTestId('legend')).toContainText('Before April')
  await expect(page.getByTestId('weak-law-note')).toBeVisible()
  await expect(page.getByTestId('video').locator('video')).toHaveAttribute('src', /libertymap-intro.*\.mp4$/)
  for (const img of await page.locator('img').all()) expect(await img.evaluate((i: HTMLImageElement) => i.complete || i.loading === 'lazy')).toBe(true)
})

test('ranking lists only rule-of-law countries and opens a country', async ({ page }) => {
  await page.goto('./?lang=en')
  const ranking = page.getByTestId('ranking')
  await expect(ranking).toContainText('Only countries with working rule of law')
  await ranking.locator('[data-country]').first().click()
  await expect(page).toHaveURL(/#\/[A-Z]{3}$/)
  await expect(page.getByTestId('tfd-date')).toHaveText(/\d/)
  await page.getByRole('button', { name: /Back to the ranking/ }).click()
  await expect(ranking).toBeVisible()
})

test('country card: Tax Freedom Day, nine metrics, sources on click', async ({ page }) => {
  await page.goto('./?lang=en#/CZE')
  const card = page.getByTestId('country-card')
  await expect(card.locator('.country-name')).toHaveText('Czechia')
  await expect(page.getByTestId('tfd-date')).toContainText('6 June')
  await expect(card).toContainText('157 days of the year')
  await expect(card.locator('.tile')).toHaveCount(9)
  const rl = card.locator('[data-metric="rl"]')
  await expect(rl.getByTestId('source-link')).toBeHidden()
  await rl.locator('summary').click()
  await expect(rl.getByTestId('source-link')).toHaveAttribute('href', /api\.worldbank\.org\/v2\/country\/CZE\/indicator\/GOV_WGI_RL\.SC/)
})

test('weak rule of law is flagged on the card', async ({ page }) => {
  await page.goto('./?lang=en#/AFG')
  await expect(page.getByTestId('weak-law-card')).toBeVisible()
  await page.goto('./?lang=en#/LBY')
  await expect(page.getByTestId('no-data')).toBeVisible()
  await page.goto('./?lang=en#/CHE')
  await expect(page.getByTestId('country-card')).toBeVisible()
  await expect(page.getByTestId('weak-law-card')).toHaveCount(0)
})

test('search finds a country by its name in the UI language, keyboard only', async ({ page }) => {
  await page.goto('./?lang=cs')
  await page.locator('#q').fill('chorvat')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#\/HRV$/)
  await expect(page.locator('.country-name')).toHaveText('Chorvatsko')
  await expect(page.getByTestId('tfd-date')).toContainText('července')
})

test('click on the globe selects a country', async ({ page }) => {
  await page.goto('./?lang=en')
  await page.locator('path.land[data-iso3="DEU"]').click({ force: true })
  await expect(page).toHaveURL(/#\/DEU$/)
  await expect(page.locator('.country-name')).toHaveText('Germany')
})

test('five languages switch the whole UI', async ({ page }) => {
  await page.goto('./?lang=en#/SRB')
  const cases: [string, string, RegExp][] = [
    ['Čeština', 'cs', /Srbsko/], ['Srpski', 'sr-Latn', /Srbija/], ['Hrvatski', 'hr', /Srbija/], ['中文', 'zh-Hans', /塞尔维亚/], ['English', 'en', /Serbia/],
  ]
  for (const [name, htmlLang, country] of cases) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', htmlLang)
    await expect(page.locator('.country-name')).toHaveText(country)
  }
})

test('mobile: no horizontal overflow and the card comes into view', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  await page.goto('./?lang=en')
  await page.getByTestId('ranking').locator('[data-country]').first().click()
  await expect(page.getByTestId('country-card')).toBeInViewport()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test('without analytics configured, no banner, no counter and no third-party requests', async ({ page }) => {
  const external: string[] = []
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost')) external.push(r.url()) })
  await page.goto('./?lang=en#/CHE')
  await expect(page.getByTestId('country-card')).toBeVisible()
  await expect(page.getByTestId('consent')).toHaveCount(0)
  await expect(page.getByTestId('visitors')).toHaveCount(0)
  expect(external.filter((u) => !u.startsWith('data:'))).toEqual([])
})
