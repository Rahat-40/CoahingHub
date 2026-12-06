import { defineConfig } from '@playwright/test';

// Tests run against the production build (00 §7): `astro build` then `astro preview`.
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4400', browserName: 'chromium' },
  webServer: { command: 'npm run build && env -u CLAUDECODE -u AI_AGENT npm run preview -- --host 127.0.0.1' /* astro preview self-backgrounds under AI agents */, url: 'http://127.0.0.1:4400/', reuseExistingServer: true, timeout: 180_000 },
});
