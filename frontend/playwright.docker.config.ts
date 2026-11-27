import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests-docker',
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: process.env.E2E_FRONTEND_URL || 'http://127.0.0.1:8080',
    viewport: { width: 1440, height: 1000 },
    channel: 'chrome',
    headless: true,
  },
})
