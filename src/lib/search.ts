import { type Doc, getDocs } from '@/lib/content'
import { absoluteUrl } from '@/lib/site'
import { tasks } from '@/lib/tasks'

export type SearchResult = {
	doc: Doc
	score: number
}

export const searchPath = '/.well-known/search'
/** Longer queries are cut. The index holds about 60 pages, so more words do not help. */
const maxQueryLength = 200
const defaultLimit = 5

/** How much a word counts, by where it appears in a page. */
const fieldWeights = {
	body: 1,
	description: 4,
	headings: 2,
	tasks: 4,
	title: 8,
} as const

const stopWords = new Set(
	'a an and are as at be by can do does for from how i in into is it its me my of on or should that the this to use using want we what when where which why with you your next js nextjs'.split(
		' ',
	),
)

/** Cut common endings, so that "caching", "cached" and "caches" all match "cache". */
function stem(word: string): string {
	return word.replace(/(?<=.{3})(?:ing|ed|es|s|e)$/, '')
}

/** Words of a text. An identifier such as `searchParams` counts as a whole and by its parts. */
function toTerms(text: string): string[] {
	return (text.match(/[A-Za-z0-9]+/g) ?? [])
		.flatMap((word) => {
			const parts = word.split(/(?<=[a-z0-9])(?=[A-Z])/)
			return parts.length > 1
				? [
						word,
						...parts,
					]
				: parts
		})
		.map((word) => word.toLowerCase())
		.filter((word) => !stopWords.has(word))
		.map(stem)
}

function countTerms(doc: Doc): Map<string, number> {
	const path = doc.path.slice(1)
	const fields: Record<keyof typeof fieldWeights, string> = {
		body: doc.body,
		description: doc.description,
		headings: (doc.body.match(/^#{2,3} .+$/gm) ?? []).join('\n'),
		tasks: tasks
			.filter(({ pages }) => pages.includes(path))
			.map(({ task }) => task)
			.join('\n'),
		title: `${doc.title} ${doc.slug}`,
	}
	const counts = new Map<string, number>()
	for (const [field, weight] of Object.entries(fieldWeights)) {
		for (const term of toTerms(fields[field as keyof typeof fieldWeights])) {
			counts.set(term, (counts.get(term) ?? 0) + weight)
		}
	}
	return counts
}

// Built once per process, like the content it indexes.
const index = getDocs().map((doc) => {
	const counts = countTerms(doc)
	return {
		counts,
		doc,
		length: [
			...counts.values(),
		].reduce((sum, count) => sum + count, 0),
	}
})
const averageLength = index.reduce((sum, { length }) => sum + length, 0) / index.length

/** BM25 ranking over the weighted word counts. */
export function searchDocs(query: string, limit = defaultLimit): SearchResult[] {
	const terms = [
		...new Set(toTerms(query.slice(0, maxQueryLength))),
	].map((term) => {
		const matches = index.filter(({ counts }) => counts.has(term)).length
		return {
			rarity: Math.log(1 + (index.length - matches + 0.5) / (matches + 0.5)),
			term,
		}
	})
	return index
		.map(({ counts, doc, length }) => ({
			doc,
			score: terms.reduce((sum, { rarity, term }) => {
				const count = counts.get(term) ?? 0
				return sum + (rarity * count * 2.2) / (count + 1.2 * (0.25 + (0.75 * length) / averageLength))
			}, 0),
		}))
		.filter(({ score }) => score > 0)
		.sort((a, b) => b.score - a.score)
		.slice(0, limit)
}

/** Results as Markdown, for the search endpoint and the MCP server. */
export function searchMarkdown(query: string, limit?: number): string {
	const results = searchDocs(query, limit)
	const heading = '# Search results\n\n'
	if (results.length === 0) {
		return `${heading}No page matches this query. Try other words, or pick a page from the index: ${absoluteUrl('/llms.txt')}\n`
	}
	const sections = results.map(({ doc, score }) => {
		const base = doc.buildsOn ? ` Extends the guide ${doc.module}/${doc.buildsOn}.` : ''
		return `## [${doc.title}](${absoluteUrl(doc.markdownPath)})\n\n${doc.description}${base}\n\nPath: ${doc.path.slice(1)} · ~${doc.tokens} tokens · score ${score.toFixed(1)}\n`
	})
	return `${heading}${sections.join('\n')}\nFetch a page for its rules and code. All pages by task: ${absoluteUrl('/llms.txt')}\n`
}
