import { defineConfig, devices } from '@playwright/test'

const PORT = 3100

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    // Permet d'utiliser un Chrome déjà installé, sans téléchargement.
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
  projects: [
    { name: 'telephone', use: { ...devices['Pixel 7'] }, testIgnore: 'two-phones.spec.ts' },
    {
      name: 'ordinateur',
      use: { viewport: { width: 1360, height: 900 } },
      testMatch: 'two-phones.spec.ts',
    },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/themes`,
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
    env: { PGLITE_DIR: 'memory://' },
  },
})
