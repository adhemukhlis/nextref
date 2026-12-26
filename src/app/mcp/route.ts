import { handleMcp } from '@/lib/mcp'

/** MCP endpoint. Only POST: there is no event stream to open with GET, so Next.js answers it with 405. */
export function POST(request: Request): Promise<Response> {
	return handleMcp(request)
}
