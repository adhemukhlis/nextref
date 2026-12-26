// Lists lines that say nearly the same on two pages of content/. Run: bun scripts/check-overlap.ts
// A report, not a gate: a page is read alone, so it may repeat the short rule that it needs.
// `.claude/skills/maintain-loop` says which overlaps to keep.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

type Line = {
	page: string
	text: string
	words: Set<string>
}

const contentDir = join(fileURLToPath(new URL('..', import.meta.url)), 'content')
/** Share of words in common, from 0 to 1. */
const threshold = 0.4
const minWords = 6
/** Lists of links, which repeat page titles on purpose. */
const skippedSections = new Set([
	'Applies',
	'Sources',
])

function proseLines(page: string): Line[] {
	const raw = readFileSync(join(contentDir, page), 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '')
	return raw
		.replace(/^```[\s\S]*?^```/gm, '')
		.split(/^## /m)
		.filter((section) => !skippedSections.has(section.split('\n')[0]))
		.flatMap((section) => section.split('\n'))
		.map((text) => ({
			page,
			text,
			words: new Set((text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((word) => word.length > 2)),
		}))
		.filter(({ words }) => words.size >= minWords)
}

function similarity(a: Set<string>, b: Set<string>): number {
	const shared = [
		...a,
	].filter((word) => b.has(word)).length
	return shared / (a.size + b.size - shared)
}

const lines = readdirSync(contentDir, {
	encoding: 'utf8',
	recursive: true,
})
	.filter((name) => name.endsWith('.md'))
	.sort()
	.flatMap(proseLines)

const overlaps = lines
	.flatMap((a, index) =>
		lines
			.slice(index + 1)
			.filter((b) => b.page !== a.page)
			.map((b) => ({
				a,
				b,
				score: similarity(a.words, b.words),
			})),
	)
	.filter(({ score }) => score >= threshold)
	.sort((x, y) => y.score - x.score)

for (const { a, b, score } of overlaps) {
	console.info(`${Math.round(score * 100)}%\n  ${a.page}  ${a.text}\n  ${b.page}  ${b.text}`)
}
console.info(`overlap: ${overlaps.length} pair(s) in ${lines.length} lines`)
