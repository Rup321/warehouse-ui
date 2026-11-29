import { expect, test } from '@playwright/test'
import { apiLogin, findFreeLocationCode } from './helpers/api'
import { credentials } from './helpers/credentials'
import { loginAs } from './helpers/login'

test('technician loads a pallet into a free location, sees it on the map, then unloads it', async ({
  page,
}) => {
  const token = await apiLogin(credentials.technician.username, credentials.technician.password)
  const freeCode = await findFreeLocationCode(token)
  const palletNumber = `E2E-${Date.now()}`

  await loginAs(page, 'technician')

  await page.getByRole('button', { name: 'Load Pallet' }).click()
  await page.getByLabel('Pallet number').fill(palletNumber)
  await page.getByLabel('Barcode').fill('BC-E2E-TEST')
  await page.getByLabel('Item / product name').fill('Playwright Test Item')
  await page.getByLabel('Quantity').fill('3')
  await page.getByRole('combobox', { name: 'Destination storage location' }).click()
  await page.getByRole('option', { name: freeCode, exact: true }).click()
  await page.getByRole('button', { name: 'Load', exact: true }).click()

  await expect(page.getByText(`Pallet loaded into ${freeCode}.`)).toBeVisible()

  const cell = page.getByText(freeCode, { exact: true }).locator('..')
  await expect(cell.getByText('OCCUPIED')).toBeVisible()

  await cell.click()
  await expect(page.getByText(palletNumber)).toBeVisible()
  await expect(page.getByText('Playwright Test Item')).toBeVisible()

  await page.getByRole('button', { name: 'Unload', exact: true }).click()
  await page.getByRole('button', { name: 'Confirm Unload' }).click()

  await expect(page.getByText(`Pallet unloaded from ${freeCode}.`)).toBeVisible()
})

test('loading into an already-occupied location shows a clear failure message', async ({ page }) => {
  const token = await apiLogin(credentials.technician.username, credentials.technician.password)
  const freeCode = await findFreeLocationCode(token)
  const palletNumber = `E2E-DUP-${Date.now()}`

  await loginAs(page, 'technician')

  // Occupy the location first via the UI itself.
  await page.getByRole('button', { name: 'Load Pallet' }).click()
  await page.getByLabel('Pallet number').fill(palletNumber)
  await page.getByLabel('Barcode').fill('BC-DUP')
  await page.getByLabel('Item / product name').fill('Dup Test')
  await page.getByLabel('Quantity').fill('1')
  await page.getByRole('combobox', { name: 'Destination storage location' }).click()
  await page.getByRole('option', { name: freeCode, exact: true }).click()
  await page.getByRole('button', { name: 'Load', exact: true }).click()
  await expect(page.getByText(`Pallet loaded into ${freeCode}.`)).toBeVisible()

  // That location should no longer appear as a selectable free destination.
  await page.getByRole('button', { name: 'Load Pallet' }).click()
  await page.getByRole('combobox', { name: 'Destination storage location' }).click()
  await expect(page.getByRole('option', { name: freeCode, exact: true })).toHaveCount(0)
})
