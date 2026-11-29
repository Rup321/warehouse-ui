import { expect, test } from '@playwright/test'
import { credentials } from './helpers/credentials'
import { loginAs } from './helpers/login'

test('technician can log in and lands on the warehouse map', async ({ page }) => {
  await loginAs(page, 'technician')
  await expect(page.getByRole('heading', { name: 'Warehouse Map' })).toBeVisible()
})

test('invalid credentials show an error and do not navigate away from /login', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Username').fill(credentials.admin.username)
  await page.getByRole('textbox', { name: 'Password', exact: true }).fill('definitely-the-wrong-password')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByText(/invalid/i)).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
})

test('logout returns to login and protects the map route', async ({ page }) => {
  await loginAs(page, 'admin')
  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.goto('/map')
  await expect(page).toHaveURL(/\/login$/)
})
