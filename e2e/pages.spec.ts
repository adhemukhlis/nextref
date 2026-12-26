import { expect, test } from '@playwright/test'

import { getDocs } from '@/lib/content'
import { modules } from '@/lib/site'

const paths = [
	'/',
	'/evals',
	'/search?q=cache',
	...modules.map(({ slug }) => `/${slug}`),
	...getDocs().map((doc) => doc.path),
]

for (const path of paths) {
	test(`${path} renders without errors and fits the screen`, {
		tag: '@mobile',
	}, async ({ page }) => {
		const problems: string[] = []
		page.on('console', (message) => {
			if (
				[
					'error',
					'warning',
				].includes(message.type())
			) {
				problems.push(message.text())
			}
		})
		page.on('pageerror', (error) => problems.push(error.message))

		const response = await page.goto(path)

		expect(response?.status()).toBe(200)
		await expect(
			page.getByRole('heading', {
				level: 1,
			}),
		).toHaveCount(1)
		const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
		expect(overflow, 'horizontal overflow in pixels').toBe(0)
		expect(problems).toEqual([])
	})
}

test('every internal link and anchor resolves', async ({ request }) => {
	const html = new Map<string, string>()
	for (const path of paths) {
		html.set(path, await (await request.get(path)).text())
	}
	const links = new Map<string, string>()
	for (const [from, body] of html) {
		for (const [, href] of body.matchAll(/<a [^>]*href="(\/[^"]*|#[^"]*)"/g)) {
			links.set(href.startsWith('#') ? `${from}${href}` : href, from)
		}
	}
	const broken: string[] = []
	for (const [link, from] of links) {
		const [path, id] = link.split('#')
		const body = html.get(path)
		const ok = body ? !id || body.includes(`id="${id}"`) : (await request.get(path)).ok()
		if (!ok) {
			broken.push(`${from} -> ${link}`)
		}
	}
	expect(links.size).toBeGreaterThan(paths.length)
	expect(broken).toEqual([])
})
