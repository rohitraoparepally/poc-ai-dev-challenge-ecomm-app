import { test, expect } from '@playwright/test'
import { TOKENS } from '../src/tokens'

const admin = TOKENS.find((t) => t.role === 'admin')!

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.selectOption('select', admin.token)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL('/admin')
})

test('admin can list merchants', async ({ page }) => {
  const table = page.getByTestId('merchants-table')
  await expect(table).toBeVisible()
  const rows = table.locator('tbody tr')
  expect(await rows.count()).toBe(10)
})

test('admin can view reports', async ({ page }) => {
  await page.getByRole('button', { name: 'reports' }).click()

  const summary = page.getByTestId('order-summary')
  await expect(summary).toBeVisible()
  const totalOrders = summary.locator('p.text-3xl').first()
  const count = parseInt(await totalOrders.textContent() ?? '0', 10)
  expect(count).toBeGreaterThan(0)

  const topProducts = page.getByTestId('top-products')
  await expect(topProducts).toBeVisible()
})
