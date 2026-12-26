import { Suspense } from 'react'

import { JsonLd } from '@/components/json-ld'
import { PageLink } from '@/components/page-link'
import { searchDocs, searchPath } from '@/lib/search'
import { absoluteUrl } from '@/lib/site'

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
	alternates: {
		canonical: '/search',
	},
	description: 'Search the rules and guides by keyword or question.',
	robots: {
		follow: true,
		index: false,
	},
	title: 'Search',
}

/** The only part that reads the request. The rest of the page is in the static shell. */
async function Results({ searchParams }: Pick<PageProps<'/search'>, 'searchParams'>): Promise<ReactNode> {
	const { q } = await searchParams
	const query = (Array.isArray(q) ? q[0] : q)?.trim()
	if (!query) {
		return <p>Type a keyword or a question in the search field above.</p>
	}
	const results = searchDocs(query, 10)
	return (
		<>
			{/* A browser agent that submits the WebMCP form reads the results from this block. */}
			<JsonLd
				data={{
					'@context': 'https://schema.org',
					'@type': 'ItemList',
					itemListElement: results.map(({ doc }, index) => ({
						'@type': 'ListItem',
						description: doc.description,
						name: doc.title,
						position: index + 1,
						url: absoluteUrl(doc.markdownPath),
					})),
					name: `Search results for "${query}"`,
				}}
			/>
			<p className="meta">
				{results.length === 0 ? 'No page matches' : 'Best matches for'} “{query}”
			</p>
			<ul className="doc-list">
				{results.map(({ doc }) => (
					<li key={doc.path}>
						<PageLink path={doc.path}>{doc.title}</PageLink>
						<span>{doc.description}</span>
						<small>
							~{doc.tokens} tokens · <a href={doc.markdownPath}>.md</a>
						</small>
					</li>
				))}
			</ul>
		</>
	)
}

export default function SearchPage({ searchParams }: PageProps<'/search'>): ReactNode {
	return (
		<article className="doc">
			<h1>Search</h1>
			<Suspense fallback={<p className="meta">Searching…</p>}>
				<Results searchParams={searchParams} />
			</Suspense>
			<p className="meta">
				For agents: <code>{searchPath}?q=…</code> returns Markdown, and <code>/mcp</code> is an MCP server.
			</p>
		</article>
	)
}
