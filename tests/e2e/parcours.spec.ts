import { expect, test, type Page } from '@playwright/test'

const DEMO = { email: 'demo@budgetzen.fr', password: 'Demo1234' }

/** Le badge d'erreurs de Nuxt (mode dev uniquement) peut recouvrir les boutons en bas d'écran. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => {
      const st = document.createElement('style')
      st.textContent = 'nuxt-error-overlay-badge, nuxt-error-overlay { display: none !important; }'
      document.head.appendChild(st)
    })
  })
})

async function login(page: Page) {
  await page.goto('/login')
  await page.getByLabel('Email').fill(DEMO.email)
  await page.getByLabel('Mot de passe', { exact: true }).fill(DEMO.password)
  await page.getByRole('button', { name: /se connecter/i }).click()
  await expect(page).toHaveURL(/dashboard/, { timeout: 15_000 })
}

test('1. inscription puis onboarding', async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`
  await page.goto('/register')
  await page.getByLabel('Nom').fill('Test E2E')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill('Password1')
  await page.getByLabel(/confirm/i).fill('Password1')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: /créer mon compte/i }).click()
  await expect(page).toHaveURL(/onboarding/, { timeout: 20_000 })
})

test('2. connexion et tableau de bord', async ({ page }) => {
  await login(page)
  await expect(page.getByRole('heading', { name: /tableau de bord/i })).toBeVisible()
  await expect(page.getByLabel('Chiffres clés')).toBeVisible({ timeout: 15_000 })
})

test('3. ajout rapide d\'une dépense', async ({ page }) => {
  await login(page)
  await page.getByRole('button', { name: /nouvelle transaction/i }).first().click()
  const dialog = page.getByRole('dialog', { name: 'Nouvelle transaction' })
  await expect(dialog.getByLabel('Compte')).not.toHaveValue('', { timeout: 15_000 })
  await dialog.getByLabel('Montant').fill('12,40')
  await dialog.getByLabel(/description/i).fill('Café e2e')
  await page.getByRole('button', { name: /^ajouter$/i }).click()
  await expect(dialog).toBeHidden({ timeout: 15_000 })
})

test('4. recherche et filtres des transactions', async ({ page }) => {
  await login(page)
  await page.goto('/transactions?period=all')
  await page.getByPlaceholder(/description, note, lieu/i).fill('Loyer')
  await expect(page).toHaveURL(/search=Loyer/, { timeout: 10_000 })
})

test('5. création d\'un budget', async ({ page }) => {
  await login(page)
  await page.goto('/budgets')
  await page.getByRole('button', { name: /nouveau budget/i }).click()
  await expect(page.getByRole('dialog', { name: 'Nouveau budget' })).toBeVisible()
})

test('6. afficher / masquer le mot de passe', async ({ page }) => {
  await page.goto('/login')
  const field = page.getByLabel('Mot de passe', { exact: true })
  await field.fill('Secret123')
  await expect(field).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: 'Afficher le mot de passe' }).click()
  await expect(field).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: 'Masquer le mot de passe' }).click()
  await expect(field).toHaveAttribute('type', 'password')
})

test('7. photo de profil : envoi, affichage, suppression', async ({ page }) => {
  await login(page)
  await page.evaluate(() => (document.querySelector('#__nuxt') as any).__vue_app__.config.globalProperties.$router.push('/settings'))
  await page.getByLabel('Choisir une photo').setInputFiles('public/logo-mark.png')
  const profile = page.getByAltText('Photo de profil')
  await expect(profile).toBeVisible({ timeout: 15_000 })
  // L'image est réellement chargée (pas une image cassée)
  await expect.poll(() => profile.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
  await expect.poll(() => page.locator('header img[src*="/storage/avatars/"]').evaluate((img: HTMLImageElement) => img.naturalWidth > 0)).toBe(true)
  await page.getByRole('button', { name: 'Retirer' }).click()
  await expect(profile).toBeHidden({ timeout: 15_000 })
})

test('8. menu latéral repliable (mémorisé)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'menu latéral réservé à l\'ordinateur')
  await login(page)
  const nav = page.getByRole('complementary', { name: 'Navigation principale' })
  await expect(nav.getByText('Transactions')).toBeVisible()
  await page.screenshot({ path: 'C:/Users/HP/AppData/Local/Temp/claude/s/789793126977/scratchpad/side-open.png' })
  await page.getByRole('button', { name: 'Replier le menu' }).click()
  await expect(nav.getByText('Transactions')).toBeHidden()
  await expect(nav.getByRole('link', { name: 'Transactions' })).toBeVisible() // icône seule, toujours cliquable
  await page.reload()
  await expect(page.getByRole('button', { name: 'Déplier le menu' })).toBeVisible({ timeout: 15_000 })
  await page.waitForTimeout(800)
  await page.screenshot({ path: 'C:/Users/HP/AppData/Local/Temp/claude/s/789793126977/scratchpad/side-closed.png' })
  await page.getByRole('button', { name: 'Déplier le menu' }).click()
  await expect(nav.getByText('Transactions')).toBeVisible()
})
