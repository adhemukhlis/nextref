const textTypes = {
	json: 'application/json; charset=utf-8',
	markdown: 'text/markdown; charset=utf-8',
	plain: 'text/plain; charset=utf-8',
} as const

export function textResponse(body: string, type: keyof typeof textTypes, canonical?: string): Response {
	const headers: Record<string, string> = {
		'Content-Type': textTypes[type],
	}
	// Markdown is also served at the HTML URL. Set `Vary` here and not in next.config.ts: for prerendered
	// routes on Vercel, Next.js replaces a `Vary` from `headers()` and keeps only the one of the response.
	if (type === 'markdown') {
		headers.Vary = 'Accept'
	}
	if (canonical) {
		headers.Link = `<${canonical}>; rel="canonical"`
	}
	return new Response(body, {
		headers,
	})
}

/** JSON that agents look up before they connect. Browser agents on other sites may read it too. */
export function discoveryResponse(data: unknown, type: string): Response {
	return new Response(`${JSON.stringify(data, null, 2)}\n`, {
		headers: {
			'Access-Control-Allow-Headers': 'Content-Type, If-None-Match',
			'Access-Control-Allow-Methods': 'GET',
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Expose-Headers': 'ETag',
			'Cache-Control': 'public, max-age=3600',
			'Content-Type': type,
		},
	})
}

export function notFoundResponse(): Response {
	return new Response('Not found\n', {
		headers: {
			'Content-Type': textTypes.plain,
		},
		status: 404,
	})
}
