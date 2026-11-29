import { expect, test } from '@playwright/test'
import { loginAs } from './helpers/login'

test('auditor dashboard shows occupancy stats, a 7-day chart, and the movements table', async ({ page }) => {
  await loginAs(page, 'auditor')
  await page.goto('/dashboard')

  // "Occupied"/"Free" also appear in the recharts legend further down the
  // page; .first() targets the stat card, which renders first in the DOM.
  await expect(page.getByText('Occupied').first()).toBeVisible()
  await expect(page.getByText('Free', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('Total storage locations')).toBeVisible()
  await expect(page.getByText('Occupancy — last 7 days')).toBeVisible()
  await expect(page.getByText('Recent pallet movements')).toBeVisible()
})
