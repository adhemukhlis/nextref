/** What this site offers to agents, in the formats they look for: an AI Catalog, an API catalog and an OpenAPI description. */
import { serverCardPath, serverCardType } from '@/lib/mcp'
import { searchPath } from '@/lib/search'
import { absoluteUrl, site } from '@/lib/site'
import { skill } from '@/lib/skill'

export const openApiType = 'application/vnd.oai.openapi+json'
const openApiPath = '/openapi.json'
const documentation = `${site.repository}#for-agents`

const { hostname } = new URL(site.url)

/** https://github.com/Agent-Card/ai-catalog, also read as an ARD manifest: https://agenticresourcediscovery.org */
export const aiCatalog = {
	entries: [
		{
			displayName: `${site.name} MCP server`,
			identifier: `urn:air:${hostname}:${site.name}:mcp`,
			representativeQueries: [
				'How do I cache data in Next.js 16?',
				'Build a form with a Server Action',
				'Choose static or dynamic rendering for a component',
			],
			type: serverCardType,
			url: absoluteUrl(serverCardPath),
		},
		{
			displayName: `${site.name} skill`,
			identifier: `urn:air:${hostname}:${site.name}:skill`,
			representativeQueries: [
				'Install Next.js 16 rules for a coding agent',
				'Review Next.js App Router code',
			],
			type: 'application/agent-skills+gzip',
			url: absoluteUrl(skill.archivePath),
		},
		{
			displayName: `${site.name} search API`,
			identifier: `urn:air:${hostname}:${site.name}:openapi`,
			representativeQueries: [
				'Search Next.js 16 rules and guides',
				'Find the page about revalidating after a write',
			],
			type: openApiType,
			url: absoluteUrl(openApiPath),
		},
	],
	host: {
		displayName: site.name,
	},
	specVersion: '0.9',
}

export const apiCatalogPath = '/.well-known/api-catalog'
export const apiCatalogType = 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"'

/** https://www.rfc-editor.org/rfc/rfc9727. No `status` link: the site has no health endpoint. */
export const apiCatalog = {
	linkset: [
		{
			anchor: absoluteUrl(searchPath),
			'service-desc': [
				{
					href: absoluteUrl(openApiPath),
					type: openApiType,
				},
			],
			'service-doc': [
				{
					href: documentation,
					type: 'text/html',
				},
			],
		},
		{
			anchor: absoluteUrl('/mcp'),
			'service-desc': [
				{
					href: absoluteUrl(serverCardPath),
					type: serverCardType,
				},
			],
			'service-doc': [
				{
					href: documentation,
					type: 'text/html',
				},
			],
		},
	],
}

function textContent(type: string): Record<string, unknown> {
	return {
		[type]: {
			schema: {
				type: 'string',
			},
		},
	}
}

export const openApi = {
	externalDocs: {
		url: documentation,
	},
	info: {
		description: `${site.description} ${site.disclaimer}`,
		license: {
			identifier: 'MIT',
			name: 'MIT',
		},
		title: `${site.name} search API`,
		version: '1.0.0',
	},
	openapi: '3.1.0',
	paths: {
		'/{module}/{slug}.md': {
			get: {
				operationId: 'readPage',
				parameters: [
					'module',
					'slug',
				].map((name) => ({
					in: 'path',
					name,
					required: true,
					schema: {
						type: 'string',
					},
				})),
				responses: {
					'200': {
						content: textContent('text/markdown'),
						description: 'The page',
					},
					'404': {
						description: 'No such page',
					},
				},
				summary: 'Read one page as Markdown',
			},
		},
		[searchPath]: {
			get: {
				operationId: 'searchDocs',
				parameters: [
					{
						description: 'Keywords or a question, such as "revalidate after a write"',
						in: 'query',
						name: 'q',
						required: true,
						schema: {
							minLength: 1,
							type: 'string',
						},
					},
				],
				responses: {
					'200': {
						content: textContent('text/markdown'),
						description: 'The best matching pages, with the URL, description and size of each',
					},
					'400': {
						content: textContent('text/plain'),
						description: 'The query is missing',
					},
				},
				summary: 'Search the rules and guides',
			},
		},
	},
	// Public: no operation needs credentials.
	security: [],
	servers: [
		{
			url: site.url,
		},
	],
}
