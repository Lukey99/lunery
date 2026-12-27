import { expect, test, type Page } from '@playwright/test'

const openParty = async (page: Page) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Les 30 ans de Nora/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Les 30 ans de Nora' })).toBeVisible()
}

test('crée une soirée, du premier choix au plan prérempli', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Créer une soirée' }).click()
  await page.getByLabel('Nom de la soirée').fill('Fête <b>test</b>')
  await page.getByRole('button', { name: 'Continuer' }).click()
  await page.getByLabel('Lieu').fill('Au jardin')
  await page.getByRole('button', { name: 'Continuer' }).click()
  await page.getByRole('button', { name: 'Une personne de plus' }).click()
  await page.getByRole('button', { name: 'Continuer' }).click()
  await page.getByText('Joueuse').click()
  await page.getByRole('button', { name: 'Continuer' }).click()
  await page
    .getByRole('button', { name: /^Choisir/ })
    .first()
    .click()

  await expect(page).toHaveURL(/\/soirees\//)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fête <b>test</b>')
  await expect(page.getByText('0 sur 13')).toBeVisible()

  // La soirée est bien en base, pas seulement à l'écran.
  await expect(page.getByText('Soirée créée')).toBeVisible()
  await page.waitForLoadState('networkidle')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fête <b>test</b>')
})

test('une tâche ajoutée, cochée puis supprimée reste cohérente après rechargement', async ({
  page,
}) => {
  await openParty(page)
  await page.getByRole('tab', { name: 'Tâches' }).click()
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click()
  await page.getByLabel('Tâche', { exact: true }).fill('Acheter des glaçons')
  await page.getByRole('dialog').getByRole('button', { name: 'Ajouter' }).click()
  await page.getByRole('checkbox', { name: 'Acheter des glaçons' }).check()
  await expect(page.getByText('4 sur 8 terminées')).toBeVisible()

  await page
    .getByRole('button', { name: /Commander le gâteau/ })
    .first()
    .click()
  await page.getByRole('button', { name: 'Supprimer la tâche' }).click()
  await expect(page.getByText('4 sur 7 terminées')).toBeVisible()
  await page.getByRole('button', { name: 'Annuler' }).click()
  await expect(page.getByText('4 sur 8 terminées')).toBeVisible()

  await page.waitForLoadState('networkidle')
  await page.reload()
  await page.getByRole('tab', { name: 'Tâches' }).click()
  await expect(page.getByText('4 sur 8 terminées')).toBeVisible()
})

test('signale un budget dépassé', async ({ page }) => {
  await openParty(page)
  await page.getByRole('tab', { name: 'Budget' }).click()
  await page.getByRole('button', { name: 'Ajouter' }).click()
  await page.getByLabel('Libellé').fill('Traiteur')
  await page.getByLabel('Montant (€)').fill('200,50'.replace(',', '.'))
  await page.getByRole('dialog').getByRole('button', { name: 'Ajouter' }).click()
  await expect(page.getByText('Budget dépassé de')).toBeVisible()
  await expect(page.getByText('102,90')).toBeVisible()
})

test('garde une inspiration et la transforme en tâche', async ({ page }) => {
  await openParty(page)
  await page.getByRole('tab', { name: 'Idées' }).click()
  await page.getByRole('button', { name: /^Ouvrir « Des bougies/ }).click()
  const viewer = page.getByRole('dialog', { name: 'Inspirations' })
  await viewer.getByRole('button', { name: /^Garder « Des bougies/ }).click()
  await viewer.getByRole('button', { name: /^Ajouter « Des bougies/ }).click()
  await viewer.getByRole('button', { name: 'Fermer' }).click()
  await page.getByRole('button', { name: 'Gardées' }).click()
  await expect(page.getByRole('button', { name: /^Ouvrir «/ })).toHaveCount(1)
  await page.getByRole('tab', { name: 'Tâches' }).click()
  await expect(
    page.getByRole('checkbox', { name: 'Des bougies dans de simples bocaux' }),
  ).toBeVisible()
})

test('supprime une soirée puis annule', async ({ page }) => {
  await openParty(page)
  await page.getByRole('button', { name: 'Actions' }).click()
  await page.getByRole('button', { name: 'Supprimer la soirée' }).click()
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: /Les 30 ans de Nora/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Annuler' }).click()
  await expect(page.getByRole('link', { name: /Les 30 ans de Nora/ })).toBeVisible()
})

test('glisse d’un onglet à l’autre sans laisser de copie', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation')
  for (const name of ['À faire', 'Thèmes', 'Accueil', 'Thèmes'])
    await nav.getByRole('link', { name }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Thèmes')
  await expect(page.locator('.screen-ghost')).toHaveCount(0)
})
