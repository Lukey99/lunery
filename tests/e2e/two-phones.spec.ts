import { expect, test } from '@playwright/test'

test('la réponse sur le téléphone de droite remplit une place à gauche', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Les 30 ans de Nora/ }).click()
  await page.getByRole('tab', { name: 'Invités' }).click()
  const guest = page.getByRole('region', { name: 'Téléphone d’un invité' })
  await guest.getByLabel('Ton prénom').fill('Zoé')
  await guest.getByRole('button', { name: 'Répondre' }).click()
  await expect(page.getByRole('heading', { name: '7 places prises sur 12' })).toBeVisible()
})
