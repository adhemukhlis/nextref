import type { ReactNode } from 'react'

/** Shown for a moment on a client navigation, until the page arrives. As tall as the screen, so the footer does not jump. */
export function Loading(): ReactNode {
	return (
		<article className="doc loading">
			<p className="meta">Loading…</p>
		</article>
	)
}
