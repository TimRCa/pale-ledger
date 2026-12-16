import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against the production build (`vite preview`), so the
 * service worker and offline behaviour are exercised exactly as users get them.
 */
export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	retries: 0,
	reporter: 'list',
	use: {
		baseURL: 'http://localhost:4173',
		trace: 'off'
	},
	webServer: {
		command: 'npm run build && npx vite preview --port 4173 --strictPort',
		url: 'http://localhost:4173',
		reuseExistingServer: !process.env.CI,
		timeout: 180_000
	},
	projects: [
		{ name: 'android-pixel-7', use: { ...devices['Pixel 7'] } },
		{
			name: 'small-360',
			use: { browserName: 'chromium', viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
		},
		{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }
	]
});
