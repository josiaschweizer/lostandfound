import { expect, hasHorizontalScroll, isMobile, test } from './fixtures'

const ENTRIES = ['Suchen', 'Verlust melden', 'Gefunden?', 'Meine Meldungen']

test.describe('Grundlayout', () => {
  test('Startseite lädt und zeigt die vier Einstiege', async ({ page }, testInfo) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Etwas verloren?')

    const mobile = isMobile(testInfo.project.name)
    const bottomNav = page.locator('[data-bottom-nav]')
    if (mobile) {
      await expect(bottomNav).toBeVisible()
      for (const label of ENTRIES) await expect(bottomNav.getByRole('link', { name: label })).toBeVisible()
    } else {
      await expect(bottomNav).toBeHidden()
      const header = page.locator('header')
      for (const label of ENTRIES) await expect(header.getByRole('link', { name: label })).toBeVisible()
    }
    expect(await hasHorizontalScroll(page)).toBe(false)
  })

  test('kein Hamburger-Menü, «Hilfe» in der Kopfzeile', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: /menü/i })).toHaveCount(0)
    await expect(page.locator('header').getByRole('link', { name: 'Hilfe' })).toBeVisible()
  })

  test('kein Link mit «Login» oder «Anmelden»; Verwaltung über «Für Fundstellen» in Kopfzeile und Footer', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('link', { name: /login|anmelden/i })).toHaveCount(0)
    const headerLink = page.locator('header').getByRole('link', { name: 'Für Fundstellen' })
    await expect(headerLink).toBeVisible()
    await expect(headerLink).toHaveAttribute('href', '/verwaltung')
    const footerLink = page.locator('footer').getByRole('link', { name: 'Für Fundstellen' })
    await expect(footerLink).toHaveAttribute('href', '/verwaltung')
  })

  test('untere Leiste verdeckt den Footer nicht', async ({ page }) => {
    await page.goto('/')
    const link = page.locator('footer').getByRole('link', { name: 'Für Fundstellen' })
    await link.scrollIntoViewIfNeeded()
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    const linkBox = await link.boundingBox()
    const navBox = await page.locator('[data-bottom-nav]').boundingBox()
    expect(linkBox).not.toBeNull()
    if (navBox && navBox.height > 0) expect(linkBox!.y + linkBox!.height).toBeLessThanOrEqual(navBox.y)
  })

  test('Navigation führt zu den Seiten', async ({ page }, testInfo) => {
    await page.goto('/')
    const nav = isMobile(testInfo.project.name) ? page.locator('[data-bottom-nav]') : page.locator('header')
    await nav.getByRole('link', { name: 'Verlust melden' }).click()
    await expect(page).toHaveURL(/\/verlust-melden$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Verlust melden')
    await nav.getByRole('link', { name: 'Gefunden?' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ich habe etwas gefunden')
  })
})
