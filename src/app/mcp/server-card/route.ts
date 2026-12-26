import { serverCard, serverCardType } from '@/lib/mcp'
import { discoveryResponse } from '@/lib/responses'

export function GET(): Response {
	return discoveryResponse(serverCard, serverCardType)
}
