import { defineConfig, devices } from '@playwright/test';

const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL;
const testPort = 4183;

export default defineConfig({
	testDir: './tests/e2e',
	fullyParallel: true,
	retries: 0,
	reporter: 'list',
	use: { baseURL: externalBaseURL ?? `http://127.0.0.1:${testPort}`, trace: 'retain-on-failure' },
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chrome', launchOptions: { chromiumSandbox: true } } }],
	webServer: externalBaseURL ? undefined : {
		command: `PATH=/usr/bin:/bin pnpm dev --host 127.0.0.1 --port ${testPort}`,
		url: `http://127.0.0.1:${testPort}`,
		reuseExistingServer: false
	}
});
