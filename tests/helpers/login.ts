import { expect, type Page } from '@playwright/test'
import { credentials, type Role } from './credentials'

export async function loginAs(page: Page, role: Role) {
  const { username, password } = credentials[role]
  await page.goto('/login')
  await page.getByLabel('Username').fill(username)
  // Mantine's visible label is "Password *"; the input's own accessible
  // name (role=textbox) is the clean "Password" with no visibility-toggle
  // button ambiguity, unlike getByLabel which substring-matches both.
  await page.getByRole('textbox', { name: 'Password', exact: true }).fill(password)
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page).toHaveURL(/\/map$/)
}
