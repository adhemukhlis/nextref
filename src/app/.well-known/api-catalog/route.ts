import { apiCatalog, apiCatalogPath, apiCatalogType } from '@/lib/catalogs'
import { discoveryResponse } from '@/lib/responses'

export function GET(): Response {
	const response = discoveryResponse(apiCatalog, apiCatalogType)
	// RFC 9727 asks for this relation in the answer to HEAD, which Next.js derives from GET.
	response.headers.set('Link', `<${apiCatalogPath}>; rel="api-catalog"`)
	return response
}
