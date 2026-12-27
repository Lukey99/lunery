import { expect, test } from '@playwright/test'

test('un invité répond depuis un autre téléphone, sans compte', async ({ page, browser }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Les 30 ans de Nora/ }).click()
  await page.getByRole('tab', { name: 'Invités' }).click()
  await expect(page.getByRole('heading', { name: '6 places prises sur 12' })).toBeVisible()
  await page.getByRole('button', { name: 'Inviter', exact: true }).click()
  const url = await page.getByRole('link', { name: 'Voir comme un invité' }).getAttribute('href')
  await page.keyboard.press('Escape')

  // Un contexte séparé : autre appareil, aucun cookie partagé.
  const phone = await browser.newContext()
  const guest = await phone.newPage()
  const response = await guest.goto(url!)
  expect(await response!.text()).not.toContain('Commander le gâteau')
  await guest.getByLabel('Ton prénom').fill('Zoé')
  await guest.getByLabel('Accompagnants').selectOption('1')
  await guest.getByRole('button', { name: 'Répondre' }).click()
  await expect(guest.getByRole('heading', { name: 'À bientôt, Zoé !' })).toBeVisible()
  expect(await phone.cookies()).toHaveLength(0)
  await phone.close()

  // L'organisateur voit la réponse arriver sans recharger.
  await expect(page.getByRole('heading', { name: '8 places prises sur 12' })).toBeVisible({
    timeout: 12_000,
  })
})

test('chaque visiteur a son propre espace', async ({ page, browser }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Les 30 ans de Nora/ }).click()
  await expect(page).toHaveURL(/\/soirees\//)
  const other = await browser.newContext()
  const stranger = await other.newPage()
  await stranger.goto(page.url())
  await expect(stranger.getByRole('heading', { name: 'Introuvable' })).toBeVisible()
  await other.close()
})

test('un lien inconnu affiche une page claire', async ({ page }) => {
  const response = await page.goto(`/i/${crypto.randomUUID()}`)
  expect(response!.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Introuvable' })).toBeVisible()
})
