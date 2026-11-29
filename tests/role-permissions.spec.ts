import { expect, test } from '@playwright/test'
import { loginAs } from './helpers/login'

test('auditor sees the map read-only, with no Load button, and can reach the dashboard', async ({ page }) => {
  await loginAs(page, 'auditor')
  await expect(page.getByRole('heading', { name: 'Warehouse Map' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Load Pallet' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Auditor Dashboard' }).click()
  await expect(page.getByRole('heading', { name: 'Auditor Dashboard' })).toBeVisible()
})

test('auditor is blocked from the user management route', async ({ page }) => {
  await loginAs(page, 'auditor')
  await page.goto('/admin/users')
  await expect(page.getByText('Not permitted')).toBeVisible()
})

test('technician sees the Load button but not the auditor dashboard or user admin nav links', async ({
  page,
}) => {
  await loginAs(page, 'technician')
  await expect(page.getByRole('button', { name: 'Load Pallet' })).toBeVisible()
  await expect(page.getByText('Auditor Dashboard')).toHaveCount(0)
  await expect(page.getByText('User Management')).toHaveCount(0)
})

test('technician is blocked from the dashboard route', async ({ page }) => {
  await loginAs(page, 'technician')
  await page.goto('/dashboard')
  await expect(page.getByText('Not permitted')).toBeVisible()
})

test('admin sees every nav link', async ({ page }) => {
  await loginAs(page, 'admin')
  await expect(page.getByRole('button', { name: 'Warehouse Map' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Shuttle Status' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Auditor Dashboard' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'User Management' })).toBeVisible()
})
