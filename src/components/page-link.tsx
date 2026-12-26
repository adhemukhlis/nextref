import Link from 'next/link'

import type { Route } from 'next'
import type { ReactNode } from 'react'

/**
 * Link to a module or a page of content. The App Shell of these routes is only a loading line, so prefetch
 * the content too: a click then shows the page at once. Without it, React keeps the line on screen for 300 ms.
 */
export function PageLink({ children, path }: { children: ReactNode; path: string }): ReactNode {
	return (
		<Link
			href={path as Route}
			prefetch={true}>
			{children}
		</Link>
	)
}
