import { textResponse } from '@/lib/responses'
import { searchMarkdown, searchPath } from '@/lib/search'
import { absoluteUrl } from '@/lib/site'

import type { NextRequest } from 'next/server'

/** Search for agents. The answer depends on `q`, so this runs per request; a CDN may keep it until the next deploy. */
export function GET(request: NextRequest): Response {
	const query = request.nextUrl.searchParams.get('q')?.trim()
	if (!query) {
		return new Response(`Missing query. Use ${absoluteUrl(`${searchPath}?q={query}`)}\n`, {
			headers: {
				'Content-Type': 'text/plain; charset=utf-8',
			},
			status: 400,
		})
	}
	const response = textResponse(searchMarkdown(query), 'markdown')
	response.headers.set('Cache-Control', 'public, max-age=300, s-maxage=86400')
	return response
}
