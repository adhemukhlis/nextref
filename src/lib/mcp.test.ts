import { describe, expect, test } from 'bun:test'

import { handleMcp } from '@/lib/mcp'
import { site } from '@/lib/site'

const modern = '2026-07-28'
const meta = {
	'io.modelcontextprotocol/clientCapabilities': {},
	'io.modelcontextprotocol/protocolVersion': modern,
}

type Answer = {
	error?: {
		code: number
	}
	result?: Record<string, unknown> & {
		content?: {
			text: string
		}[]
	}
}

async function post(
	body: unknown,
	headers: Record<string, string> = {},
): Promise<{
	json: Answer
	status: number
}> {
	const response = await handleMcp(
		new Request(`${site.url}/mcp`, {
			body: typeof body === 'string' ? body : JSON.stringify(body),
			headers,
			method: 'POST',
		}),
	)
	const text = await response.text()
	return {
		json: (text ? JSON.parse(text) : {}) as Answer,
		status: response.status,
	}
}

function call(
	name: string,
	input: unknown,
): Promise<{
	json: Answer
	status: number
}> {
	return post({
		id: 1,
		jsonrpc: '2.0',
		method: 'tools/call',
		params: {
			arguments: input,
			name,
		},
	})
}

describe('revisions that start with initialize', () => {
	test.each([
		[
			'2025-06-18',
			'2025-06-18',
		],
		[
			'1999-01-01',
			'2025-11-25',
		],
	])('a client of %s gets %s', async (asked, given) => {
		const { json } = await post({
			id: 1,
			jsonrpc: '2.0',
			method: 'initialize',
			params: {
				protocolVersion: asked,
			},
		})
		expect(json.result?.protocolVersion).toBe(given)
	})

	test('a notification gets 202 without a body', async () => {
		const { json, status } = await post({
			jsonrpc: '2.0',
			method: 'notifications/initialized',
		})
		expect(status).toBe(202)
		expect(json).toEqual({})
	})
})

describe('revision 2026-07-28', () => {
	const request = {
		id: 1,
		jsonrpc: '2.0',
		method: 'tools/list',
		params: {
			_meta: meta,
		},
	}

	test('answers a complete request', async () => {
		const { json, status } = await post(request, {
			'mcp-method': 'tools/list',
			'mcp-protocol-version': modern,
		})
		expect(status).toBe(200)
		expect(json.result?.resultType).toBe('complete')
	})

	test('rejects headers that differ from the body', async () => {
		const { json, status } = await post(request, {
			'mcp-method': 'tools/call',
			'mcp-protocol-version': modern,
		})
		expect(status).toBe(400)
		expect(json.error?.code).toBe(-32_020)
	})

	test('names the versions it supports', async () => {
		const { json, status } = await post(
			{
				id: 1,
				jsonrpc: '2.0',
				method: 'tools/list',
			},
			{
				'mcp-protocol-version': '2030-01-01',
			},
		)
		expect(status).toBe(400)
		expect(json.error?.code).toBe(-32_022)
	})
})

describe('invalid requests', () => {
	test.each([
		[
			'broken JSON',
			'{',
			-32_700,
		],
		[
			'a batch',
			[],
			-32_600,
		],
		[
			'an id that is an object',
			{
				id: {},
				jsonrpc: '2.0',
				method: 'ping',
			},
			-32_600,
		],
	])('rejects %s', async (_, body, code) => {
		const { json, status } = await post(body)
		expect(status).toBe(400)
		expect(json.error?.code).toBe(code)
	})

	test('rejects another website', async () => {
		const { status } = await post(
			{},
			{
				origin: 'https://example.com',
			},
		)
		expect(status).toBe(403)
	})

	test('stops at a body over 1 MiB', async () => {
		const { status } = await post('x'.repeat(1_048_577))
		expect(status).toBe(413)
	})
})

describe('tools', () => {
	test.each([
		'caching/cache-life-tags',
		'/caching/cache-life-tags.md',
		`${site.url}/caching/cache-life-tags`,
		`${site.url}/caching/cache-life-tags.md`,
		'caching/cache-life-tags/',
		`${site.url}/caching/cache-life-tags#rules`,
	])('read_page accepts %s', async (path) => {
		const { json } = await call('read_page', {
			path,
		})
		expect(json.result?.isError).toBe(false)
		expect(json.result?.content?.[0]?.text).toContain('## Rules')
	})

	test('read_page reports an unknown page as a tool error', async () => {
		const { json } = await call('read_page', {
			path: '../../package.json',
		})
		expect(json.result?.isError).toBe(true)
	})

	test.each([
		{},
		{
			query: ' ',
		},
		{
			limit: 11,
			query: 'cache',
		},
		{
			limit: 1.5,
			query: 'cache',
		},
	])('search_docs rejects %j', async (input) => {
		const { json } = await call('search_docs', input)
		expect(json.result?.isError).toBe(true)
	})
})
