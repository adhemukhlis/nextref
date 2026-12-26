import { aiCatalog } from '@/lib/catalogs'
import { discoveryResponse } from '@/lib/responses'

export function GET(): Response {
	return discoveryResponse(aiCatalog, 'application/ai-catalog+json')
}
