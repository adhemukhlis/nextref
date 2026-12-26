import { getModule, llmsModule } from '@/lib/content'
import { notFoundResponse, textResponse } from '@/lib/responses'
import { absoluteUrl, modules } from '@/lib/site'

// Internal target of the `Accept: text/markdown` rewrite of `/<module>` in next.config.ts.
export function generateStaticParams(): {
	module: string
}[] {
	return modules.map((module) => ({
		module: module.slug,
	}))
}

export async function GET(_request: Request, { params }: RouteContext<'/md/[module]'>): Promise<Response> {
	const module = getModule((await params).module)
	return module ? textResponse(llmsModule(module), 'markdown', absoluteUrl(`/${module.slug}`)) : notFoundResponse()
}
