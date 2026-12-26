import { expect, test } from '@playwright/test'

test('a click shows a prefetched page while the server is unreachable', {
	tag: '@mobile',
}, async ({ context, page }) => {
	// Two requests prefetch a page: the route, then the content in its `__PAGE__` segment.
	const prefetched = page.waitForResponse(
		(response) => response.url().includes('/foundations/code-style') && response.request().headers()['next-router-segment-prefetch']?.includes('__PAGE__'),
	)
	await page.goto('/foundations')
	await (await prefetched).finished()
	await context.setOffline(true)

	await page
		.getByRole('main')
		.getByRole('link', {
			name: 'Code Style',
		})
		.click()

	await expect(page).toHaveURL('/foundations/code-style')
	await expect(
		page.getByRole('heading', {
			level: 1,
			name: 'Code Style',
		}),
	).toBeVisible()
})

test('search works with the keyboard', {
	tag: '@mobile',
}, async ({ page }) => {
	await page.goto('/')
	const field = page.getByRole('searchbox', {
		name: 'Search',
	})
	await field.fill('revalidate after a write')
	await field.press('Enter')

	await expect(page).toHaveURL('/search?q=revalidate+after+a+write')
	await expect(
		page.getByRole('main').getByRole('link', {
			name: 'Revalidation',
		}),
	).toBeVisible()
})

test('search escapes the query', async ({ page }) => {
	await page.goto(`/search?q=${encodeURIComponent('</script><img src=x onerror=alert(1)>')}`)
	await expect(page.getByText('“</script><img')).toBeVisible()
	await expect(page.getByRole('main').getByRole('img')).toHaveCount(0)
})

test('the first tab stop skips to the content', async ({ page }) => {
	await page.goto('/caching')
	await page.keyboard.press('Tab')
	const skip = page.getByRole('link', {
		name: 'Skip to content',
	})
	await expect(skip).toBeFocused()
	await expect(skip).toBeInViewport()
	await skip.press('Enter')
	await expect(page).toHaveURL('/caching#main')
})

test.describe('without JavaScript', () => {
	test.use({
		javaScriptEnabled: false,
	})

	test('a page shows its content, not the loading line', async ({ page }) => {
		await page.goto('/data/data-fetching')
		await expect(
			page.getByRole('heading', {
				name: 'Gotchas',
			}),
		).toBeVisible()
		await expect(
			page.getByText('Loading…', {
				exact: true,
			}),
		).toHaveCount(0)
	})
})
