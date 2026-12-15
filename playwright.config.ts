import { defineConfig, devices } from '@playwright/test';

// Testes de ponta a ponta do Vacatio com o Playwright da Microsoft.
// Roda contra o site publicado por padrao. Para testar build local:
//   E2E_BASE_URL=http://localhost:4173 npm run test:e2e
// No computador local, se o navegador do Playwright nao baixar, aponte
// PW_CHROMIUM_PATH para um Chromium ja instalado.
const baseURL = process.env.E2E_BASE_URL || 'https://vacatio.com.br';
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 4 : 2,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results/resultados.json' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Video exige ffmpeg do Playwright, que nem sempre baixa no ambiente local.
    video: 'off',
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
    },
  ],
});
