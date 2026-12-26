import type { ReactNode } from 'react'

/**
 * WebMCP: these attributes offer the form to an agent in the browser as a tool, without a script.
 * Browsers without WebMCP ignore them. https://developer.chrome.com/docs/ai/webmcp/declarative-api
 */
const tool = {
	toolautosubmit: '',
	tooldescription: 'Search the Next.js rules and guides on this site. Returns the best matching pages with their Markdown URLs.',
	toolname: 'search_docs',
}
const queryParameter = {
	toolparamdescription: 'Keywords or a question, such as "revalidate after a write"',
}

export function SearchForm(): ReactNode {
	return (
		<search>
			<form
				action="/search"
				className="search"
				{...tool}>
				<input
					aria-label="Search"
					maxLength={200}
					name="q"
					placeholder="Search"
					required={true}
					type="search"
					{...queryParameter}
				/>
			</form>
		</search>
	)
}
