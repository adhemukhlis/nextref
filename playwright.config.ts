import { defineConfig, devices } from '@playwright/test'

const isCI = Boolean(process.env.CI)
const url = 'http://localhost:3000'

export default defineConfig({
	forbidOnly: isCI,
	fullyParallel: true,
	// The installed Chrome, so there is no browser to download.
	projects: [
		{
			name: 'desktop',
			use: {
				...devices['Desktop Chrome'],
				channel: 'chrome',
			},
		},
		{
			grep: /@mobile/,
			name: 'mobile',
			use: {
				...devices['Pixel 7'],
				channel: 'chrome',
			},
		},
	],
	reporter: isCI ? 'github' : 'list',
	testDir: 'e2e',
	use: {
		baseURL: url,
		trace: 'retain-on-failure',
	},
	webServer: {
		// CI has built already. SITE_URL is baked in, and the tests compare absolute URLs with it.
		command: isCI ? 'bun run start' : 'bun run build && bun run start',
		env: {
			SITE_URL: url,
		},
		timeout: 180_000,
		url,
	},
})
