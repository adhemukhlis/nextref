/**
 * A read-only MCP server over Streamable HTTP, written by hand to keep the runtime dependencies at three.
 * It is stateless: every request gets one JSON answer, with no session and no event stream.
 * Clients of revision 2026-07-28 send their version with each request; older ones start with `initialize`.
 * https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http
 */
import { getDocs } from '@/lib/content'
import { searchMarkdown } from '@/lib/search'
import { absoluteUrl, site } from '@/lib/site'

type JsonObject = Record<string, unknown>

type RpcRequest = {
	id?: number | string
	method: string
	params: JsonObject
}

type Tool = {
	definition: JsonObject & {
		name: string
	}
	run: (input: JsonObject) => JsonObject
}

const modernVersion = '2026-07-28'
const legacyVersions = [
	'2025-11-25',
	'2025-06-18',
	'2025-03-26',
]
const supportedVersions = [
	modernVersion,
	...legacyVersions,
]
const metaPrefix = 'io.modelcontextprotocol/'
/**
 * In bytes. The specification sets no limit, so this one is ours: a normal request is about 0.5 KB, and
 * the longest output of a current model, about 320 KB of English, still fits.
 */
const maxBodySize = 1_048_576
const maxResults = 10

const errorCodes = {
	headerMismatch: -32_020,
	invalidParams: -32_602,
	invalidRequest: -32_600,
	methodNotFound: -32_601,
	parse: -32_700,
	unsupportedVersion: -32_022,
} as const

const serverInfo = {
	/** Reverse DNS, such as app.vercel.nextcontext/nextcontext. */
	name: `${new URL(site.url).hostname.split('.').reverse().join('.')}/${site.name}`,
	title: site.name,
	version: '1.0.0',
}

export const serverCardType = 'application/mcp-server-card+json'
export const serverCardPath = '/mcp/server-card'

/** https://github.com/modelcontextprotocol/ext-server-card */
export const serverCard = {
	$schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
	...serverInfo,
	description: 'Search and read opinionated Next.js 16 rules and guides for AI coding agents.',
	remotes: [
		{
			supportedProtocolVersions: supportedVersions,
			type: 'streamable-http',
			url: absoluteUrl('/mcp'),
		},
	],
	repository: {
		source: 'github',
		url: site.repository,
	},
	websiteUrl: absoluteUrl('/'),
}

const instructions = `Rules and complete guides for Next.js ${site.nextVersion} App Router with Cache Components: one recommended way per decision. Before you write or review Next.js code, call search_docs with the task, then read_page for the two or three pages that fit. ${site.disclaimer}`

function toolText(text: string, isError = false): JsonObject {
	return {
		content: [
			{
				text,
				type: 'text',
			},
		],
		isError,
	}
}

const annotations = {
	openWorldHint: false,
	readOnlyHint: true,
}

const tools: Tool[] = [
	{
		definition: {
			annotations,
			description: `Search the Next.js ${site.nextVersion} rules and guides. Returns the best matching pages with their path, description and size, not their content.`,
			inputSchema: {
				additionalProperties: false,
				properties: {
					limit: {
						description: 'Number of results, 5 by default',
						maximum: maxResults,
						minimum: 1,
						type: 'integer',
					},
					query: {
						description: 'Keywords or a question, such as "revalidate after a write"',
						type: 'string',
					},
				},
				required: [
					'query',
				],
				type: 'object',
			},
			name: 'search_docs',
			title: 'Search the docs',
		},
		run({ limit, query }): JsonObject {
			if (typeof query !== 'string' || !query.trim()) {
				return toolText('`query` must be a non-empty string.', true)
			}
			if (limit !== undefined && !(Number.isInteger(limit) && Number(limit) >= 1 && Number(limit) <= maxResults)) {
				return toolText(`\`limit\` must be an integer from 1 to ${maxResults}.`, true)
			}
			return toolText(searchMarkdown(query, limit as number | undefined))
		},
	},
	{
		definition: {
			annotations,
			description: 'Read one page as Markdown: its rules, code and official sources. Get the path from search_docs.',
			inputSchema: {
				additionalProperties: false,
				properties: {
					path: {
						description: 'Page path, such as "caching/cache-life-tags", or the URL of the page',
						type: 'string',
					},
				},
				required: [
					'path',
				],
				type: 'object',
			},
			name: 'read_page',
			title: 'Read a page',
		},
		run({ path }): JsonObject {
			if (typeof path !== 'string') {
				return toolText('`path` must be a string.', true)
			}
			const wanted = `/${path
				.trim()
				.replace(site.url, '')
				.replace(/[?#].*$/, '')
				.replace(/^\/+|\/+$|\.md$/g, '')}`
			const doc = getDocs().find((candidate) => candidate.path === wanted)
			return doc ? toolText(doc.markdown) : toolText(`No page at "${path.slice(0, 200)}". Find the path with search_docs.`, true)
		},
	},
]

function isObject(value: unknown): value is JsonObject {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function reply(body: JsonObject, status = 200): Response {
	return Response.json(
		{
			jsonrpc: '2.0',
			...body,
		},
		{
			headers: {
				'Cache-Control': 'no-store',
			},
			status,
		},
	)
}

function fail(code: number, message: string, status: number, id?: number | string, data?: JsonObject): Response {
	return reply(
		{
			error: {
				code,
				...(data && {
					data,
				}),
				message,
			},
			...(id !== undefined && {
				id,
			}),
		},
		status,
	)
}

function parseJson(text: string): unknown {
	try {
		return JSON.parse(text) as unknown
	} catch {
		return
	}
}

function parseMessage(text: string): RpcRequest | Response {
	const message = parseJson(text)
	if (message === undefined) {
		return fail(errorCodes.parse, 'Parse error', 400)
	}
	if (!isObject(message) || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
		return fail(errorCodes.invalidRequest, 'The body must be a single JSON-RPC 2.0 request or notification', 400)
	}
	const { id, method, params = {} } = message
	if (id !== undefined && typeof id !== 'string' && typeof id !== 'number') {
		return fail(errorCodes.invalidRequest, '`id` must be a string or a number', 400)
	}
	if (!isObject(params)) {
		return fail(errorCodes.invalidParams, '`params` must be an object', 400, id)
	}
	return {
		id,
		method,
		params,
	}
}

/** Header values outside plain ASCII arrive as `=?base64?...?=`. */
function decodeHeader(value: string | null): string | null {
	const encoded = value && /^=\?base64\?(.*)\?=$/.exec(value)
	return encoded ? Buffer.from(encoded[1], 'base64').toString('utf8') : value
}

/** Check the version and, for a modern request, that the headers repeat the body. Returns the version, or the error. */
function negotiate(headers: Headers, { id, method, params }: RpcRequest): string | undefined | Response {
	const meta = isObject(params._meta) ? params._meta : {}
	const header = headers.get('mcp-protocol-version')
	const declared = meta[`${metaPrefix}protocolVersion`]
	if (declared !== undefined && declared !== header) {
		return fail(errorCodes.headerMismatch, 'Header mismatch: MCP-Protocol-Version does not match the version in _meta', 400, id)
	}
	if (header !== null && !supportedVersions.includes(header)) {
		return fail(errorCodes.unsupportedVersion, 'Unsupported protocol version', 400, id, {
			requested: header,
			supported: supportedVersions,
		})
	}
	if (header !== modernVersion) {
		return header ?? undefined
	}
	if (declared === undefined || !isObject(meta[`${metaPrefix}clientCapabilities`])) {
		return fail(errorCodes.invalidParams, `_meta must have ${metaPrefix}protocolVersion and ${metaPrefix}clientCapabilities`, 400, id)
	}
	if (headers.get('mcp-method') !== method) {
		return fail(errorCodes.headerMismatch, 'Header mismatch: Mcp-Method does not match the method', 400, id)
	}
	if (method === 'tools/call' && decodeHeader(headers.get('mcp-name')) !== params.name) {
		return fail(errorCodes.headerMismatch, 'Header mismatch: Mcp-Name does not match the tool name', 400, id)
	}
	return header
}

const cacheable = {
	cacheScope: 'public',
	ttlMs: 3_600_000,
}

function initialize({ protocolVersion }: JsonObject): JsonObject {
	return {
		capabilities: {
			tools: {},
		},
		instructions,
		protocolVersion: legacyVersions.find((version) => version === protocolVersion) ?? legacyVersions[0],
		serverInfo,
	}
}

function answer({ id, method, params }: RpcRequest, modern: boolean): Response {
	function succeed(result: JsonObject): Response {
		return reply({
			id,
			result: modern
				? {
						...result,
						_meta: {
							[`${metaPrefix}serverInfo`]: serverInfo,
						},
						resultType: 'complete',
					}
				: result,
		})
	}
	if (method === 'tools/list') {
		return succeed({
			tools: tools.map(({ definition }) => definition),
			...(modern && cacheable),
		})
	}
	if (method === 'tools/call') {
		const tool = tools.find(({ definition }) => definition.name === params.name)
		return tool ? succeed(tool.run(isObject(params.arguments) ? params.arguments : {})) : fail(errorCodes.invalidParams, 'Unknown tool', 200, id)
	}
	if (modern && method === 'server/discover') {
		return succeed({
			capabilities: {
				tools: {},
			},
			instructions,
			supportedVersions,
			...cacheable,
		})
	}
	if (!modern && method === 'initialize') {
		return succeed(initialize(params))
	}
	if (!modern && method === 'ping') {
		return succeed({})
	}
	return fail(errorCodes.methodNotFound, 'Method not found', modern ? 404 : 200, id)
}

/** Read the body, or return nothing when it is too large. Stops at the limit, because a chunked request does not state its length. */
async function readBody({ body, headers }: Request): Promise<string | undefined> {
	if (Number(headers.get('content-length')) > maxBodySize) {
		return
	}
	const decoder = new TextDecoder()
	let size = 0
	let text = ''
	for await (const chunk of body ?? []) {
		size += chunk.byteLength
		if (size > maxBodySize) {
			return
		}
		text += decoder.decode(chunk, {
			stream: true,
		})
	}
	return text + decoder.decode()
}

export async function handleMcp(request: Request): Promise<Response> {
	// The specification requires this check. Agents and editors send no Origin; another website does.
	const origin = request.headers.get('origin')
	if (origin && origin !== new URL(site.url).origin) {
		return fail(errorCodes.invalidRequest, 'Origin not allowed', 403)
	}
	const text = await readBody(request)
	if (text === undefined) {
		return fail(errorCodes.invalidRequest, 'Request too large', 413)
	}
	const message = parseMessage(text)
	if (message instanceof Response) {
		return message
	}
	if (message.id === undefined) {
		return new Response(null, {
			status: 202,
		})
	}
	const version = negotiate(request.headers, message)
	return version instanceof Response ? version : answer(message, version === modernVersion)
}
