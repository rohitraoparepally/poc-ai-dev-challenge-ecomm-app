import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  webServer: [
    {
      command: 'pnpm exec tsx ../../gateway/server.ts',
      cwd: new URL('../../', import.meta.url).pathname,
      port: 3000,
      reuseExistingServer: true,
      timeout: 15000,
    },
    {
      command: 'pnpm exec vite',
      cwd: new URL('.', import.meta.url).pathname,
      port: 5173,
      reuseExistingServer: true,
      timeout: 15000,
    },
  ],
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
