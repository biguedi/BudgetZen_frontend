import { expect, test } from '@playwright/test'

const PAGES = ['/dashboard', '/transactions?period=all', '/accounts', '/categories', '/budgets', '/recurring', '/goals', '/reports', '/settings', '/settings?tab=security', '/settings?tab=preferences', '/settings?tab=import', '/settings?tab=data', '/privacy', '/terms']

test('toutes les pages s\'affichent sans erreur', async ({ page }) => {
  test.setTimeout(240_000)
  const errors: string[] = []
  page.on('pageerror', e => errors.push(`${page.url()} → ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error' && !/401|Failed to load resource/.test(m.text())) errors.push(`${page.url()} → ${m.text()}`) })
  await page.goto('/login')
  await page.getByLabel('Email').fill('demo@budgetzen.fr')
  await page.getByLabel('Mot de passe', { exact: true }).fill('Demo1234')
  await page.getByRole('button', { name: /se connecter/i }).click()
  await page.waitForURL(/dashboard/, { timeout: 15_000 })
  for (const p of PAGES) {
    // Navigation interne (SPA), comme un utilisateur : pas de rechargement complet.
    await page.evaluate(to => (document.querySelector('#__nuxt') as any).__vue_app__.config.globalProperties.$router.push(to), p)
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({ timeout: 15_000 })
    await page.waitForLoadState('networkidle')
  }
  // Onglets des rapports
  await page.evaluate(() => (document.querySelector('#__nuxt') as any).__vue_app__.config.globalProperties.$router.push('/reports'))
  for (const t of ['Annuel', 'Par catégorie', 'Comparer', 'Trésorerie', 'Calendrier']) {
    await page.getByRole('tab', { name: t }).click()
    await page.waitForLoadState('networkidle')
  }
  expect(errors).toEqual([])
})
