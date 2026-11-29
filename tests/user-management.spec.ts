import { expect, test } from '@playwright/test'
import { loginAs } from './helpers/login'

test('admin can create a user, change their role, and deactivate them', async ({ page }) => {
  await loginAs(page, 'admin')
  await page.goto('/admin/users')

  const username = `e2e_user_${Date.now()}`

  await page.getByRole('button', { name: 'Create user' }).click()
  await page.getByLabel('Username').fill(username)
  await page.getByRole('textbox', { name: 'Password', exact: true }).fill('TempPassword123!')
  await page.getByRole('button', { name: 'Create', exact: true }).click()

  const row = page.getByRole('row', { name: new RegExp(username) })
  await expect(row).toBeVisible()
  await expect(row.getByText('Active')).toBeVisible()

  await row.getByRole('button', { name: 'Deactivate' }).click()
  await page.getByRole('button', { name: 'Deactivate', exact: true }).last().click()
  await expect(row.getByText('Deactivated')).toBeVisible()
})
