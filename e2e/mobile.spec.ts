import { expect, hasHorizontalScroll, isMobile, loginAs, test } from './fixtures'

const PUBLIC_PAGES = ['/', '/suche', '/suche?q=jacke&farbe=blue', '/fund/BSM-2026-0006', '/fund/BSM-2026-0002', '/fundstellen', '/o/berufsschule-musterstadt', '/verlust-melden', '/gefunden', '/hilfe', '/meine-meldungen', '/verwaltung/login', '/gibt-es-nicht']

for (const path of PUBLIC_PAGES) {
  test(`kein horizontales Scrollen, Überschrift vorhanden: ${path}`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    expect(await hasHorizontalScroll(page)).toBe(false)
  })
}

test('alle Verwaltungsseiten bleiben innerhalb des Viewports', async ({ page }, testInfo) => {
  test.skip(!isMobile(testInfo.project.name), 'Mobile- und Zwischenbreiten-Prüfung')
  await loginAs(page)
  const routes = [
    '/verwaltung',
    '/verwaltung/funde',
    '/verwaltung/funde/neu',
    '/verwaltung/meldungen',
    '/verwaltung/anfragen',
    '/verwaltung/postausgang',
    '/verwaltung/fundstelle',
  ]
  for (const route of routes) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await hasHorizontalScroll(page), route).toBe(false)
  }

  for (const listRoute of ['/verwaltung/funde', '/verwaltung/meldungen', '/verwaltung/anfragen']) {
    await page.goto(listRoute)
    const detail = page.getByRole('main').getByRole('link').filter({ has: page.locator('h2, [data-testid]') }).first()
    if (await detail.count()) {
      await detail.click()
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      expect(await hasHorizontalScroll(page), `${listRoute}/:id`).toBe(false)
    }
  }
})

test('mobiles Filter-Sheet schreibt Filter in die URL und Chips entfernen sie wieder', async ({ page }, testInfo) => {
  test.skip(!isMobile(testInfo.project.name), 'Filter-Sheet ist nur unter lg sichtbar')
  await page.goto('/suche')
  await page.getByRole('button', { name: /^Filter/ }).click()
  const sheet = page.getByRole('dialog', { name: 'Filter' })
  await expect(sheet).toBeVisible()
  await sheet.getByRole('button', { name: 'Blau', exact: true }).click()
  await sheet.getByRole('button', { name: /Ergebnisse anzeigen/ }).click()
  await expect(page).toHaveURL(/farbe=blue/)
  const chip = page.getByRole('button', { name: /Blau.*entfernen/ })
  await expect(chip).toBeVisible()
  await chip.click()
  await expect(page).not.toHaveURL(/farbe=blue/)
})

test('mobile Touch-Ziele sind mindestens 44 Pixel gross', async ({ page }, testInfo) => {
  test.skip(!isMobile(testInfo.project.name), 'Touch-Prüfung')
  await page.goto('/suche?farbe=blue')
  const targets = [
    ...await page.locator('[data-bottom-nav] a').all(),
    ...await page.getByRole('button', { name: /^Filter/ }).all(),
    ...await page.getByRole('button', { name: /Blau.*entfernen/ }).all(),
  ]
  for (const target of targets) {
    const box = await target.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }

  await loginAs(page)
  await page.goto('/verwaltung/funde')
  for (const target of await page.getByRole('button', { name: /Abgeholt|Entsorgen/ }).all()) {
    const box = await target.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }
})

test('Mehr-Navigation erreicht Postausgang und Fundstelle', async ({ page }, testInfo) => {
  test.skip(!isMobile(testInfo.project.name), 'Mobile Navigation')
  await loginAs(page)
  await page.getByRole('button', { name: 'Mehr' }).click()
  const sheet = page.getByRole('dialog', { name: 'Weitere Bereiche' })
  await sheet.getByRole('link', { name: 'Postausgang' }).click()
  await expect(page).toHaveURL(/\/verwaltung\/postausgang$/)
  await page.getByRole('button', { name: 'Mehr' }).click()
  await page.getByRole('dialog', { name: 'Weitere Bereiche' }).getByRole('link', { name: 'Fundstelle' }).click()
  await expect(page).toHaveURL(/\/verwaltung\/fundstelle$/)
})
