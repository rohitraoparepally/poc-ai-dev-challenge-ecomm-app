import { test, expect } from '@playwright/test'
import { TOKENS } from '../src/tokens'

const acme = TOKENS.find((t) => t.merchantId === 'acme')!

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.selectOption('select', acme.token)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL('/merchant')
})

test('merchant can list products', async ({ page }) => {
  const grid = page.getByTestId('products-grid')
  await expect(grid).toBeVisible()
  const cards = grid.locator('[class*="rounded-xl"]')
  await expect(cards).toHaveCount(await cards.count())
  expect(await cards.count()).toBeGreaterThan(0)
})

test('merchant can search products', async ({ page }) => {
  await page.getByPlaceholder('Search products…').fill('Widget')
  await page.getByRole('button', { name: 'Search' }).click()
  const grid = page.getByTestId('products-grid')
  await expect(grid).toBeVisible()
  const cards = grid.locator('[class*="rounded-xl"]')
  expect(await cards.count()).toBeGreaterThan(0)
})

test('merchant can place an order', async ({ page }) => {
  const grid = page.getByTestId('products-grid')
  await expect(grid).toBeVisible()
  await grid.locator('button', { hasText: 'Order' }).first().click()

  await page.getByPlaceholder('Jane Doe').fill('Test User')
  await page.getByPlaceholder('jane@example.com').fill('test@example.com')
  await page.getByPlaceholder('123 Main St').fill('1 Test St')
  // city, state, zip fields
  await page.locator('input').nth(5).fill('Springfield')
  await page.locator('input').nth(6).fill('IL')
  await page.locator('input').nth(7).fill('62701')

  await page.getByRole('button', { name: 'Place Order' }).click()
  await expect(page.getByText('Order placed!')).toBeVisible()
})

test('merchant can view orders', async ({ page }) => {
  await page.getByRole('button', { name: 'orders' }).click()
  const table = page.getByTestId('orders-table')
  await expect(table).toBeVisible()
  const rows = table.locator('tbody tr')
  expect(await rows.count()).toBeGreaterThan(0)
})
