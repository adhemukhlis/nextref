import { describe, expect, test } from 'bun:test'

import { searchDocs, searchMarkdown } from '@/lib/search'

/** What a reader types, and the page that answers it. It must be among the first three results. */
const queries = {
	'cache handler redis': 'caching/private-remote-caches',
	'content security policy': 'security/csp-security-headers',
	'docker image': 'operate/self-hosting-docker',
	'environment variables': 'foundations/environment-variables',
	generateStaticParams: 'caching/keeping-pages-static',
	'How do I test a page with Playwright?': 'quality/testing',
	'loading.tsx or Suspense': 'data/streaming-suspense',
	'read cookies': 'data/request-apis',
	'revalidate after a write': 'mutations/revalidation',
	'when to add use client': 'components/server-client-boundary',
}

describe('searchDocs', () => {
	test.each(Object.entries(queries))('%s finds %s', (query, path) => {
		expect(searchDocs(query, 3).map(({ doc }) => doc.path)).toContain(`/${path}`)
	})

	test('matches the forms of a word', () => {
		const [first] = searchDocs('cached caching caches')
		expect(first?.doc.module).toBe('caching')
	})

	test('finds nothing for stop words, symbols and unknown words', () => {
		expect(searchDocs('how to use the')).toEqual([])
		expect(searchDocs('?? && 日本語')).toEqual([])
		expect(searchDocs('zxqwv')).toEqual([])
	})

	test('sorts by score and respects the limit', () => {
		const scores = searchDocs('cache', 4).map(({ score }) => score)
		expect(scores).toHaveLength(4)
		expect(scores).toEqual(scores.toSorted((a, b) => b - a))
	})
})

test('searchMarkdown points to the index when nothing matches', () => {
	expect(searchMarkdown('zxqwv')).toContain('/llms.txt')
})
