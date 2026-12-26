import { llmsIndex } from '@/lib/content'
import { textResponse } from '@/lib/responses'
import { absoluteUrl } from '@/lib/site'

// Internal target of the `Accept: text/markdown` rewrite of `/` in next.config.ts.
export function GET(): Response {
	return textResponse(llmsIndex(), 'markdown', absoluteUrl('/'))
}
