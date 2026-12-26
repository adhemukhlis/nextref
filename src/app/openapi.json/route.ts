import { openApi, openApiType } from '@/lib/catalogs'
import { discoveryResponse } from '@/lib/responses'

export function GET(): Response {
	return discoveryResponse(openApi, openApiType)
}
