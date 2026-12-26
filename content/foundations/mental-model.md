---
title: Mental Model
description: Choose static, cached, streamed or client per component, so one dynamic part never makes a page dynamic
order: 4
updated: 2026-12-26
---

Static is not the goal; the right choice for each component is. One response carries them all.

## Rules

- Decide per component, from what it shows, never for the whole route.
- When a page looks dynamic, find the component that needs the request, move the read into it and give it its own `<Suspense>`. The rest prerenders.
- Give each async read one of two answers: cache it, or stream it. Nothing is cached until you write `'use cache'`.
- Do not serve stale or shared data only to keep a page static.
- Render on the server by default, and send JavaScript only for interaction.

## Decision

| It shows | Use | Runs |
| --- | --- | --- |
| The same for everyone until the next deploy | Plain Server Component | At build |
| Shared data that may be a little old | `'use cache'` with `cacheLife` | At build, then on revalidation |
| Shared data that must be current | Uncached read in `<Suspense>` | Every request |
| This visitor, or `searchParams` | Request read in `<Suspense>` | Every request |
| State that changes in the browser | Client Component | Prerender, then browser |
| No UI: search API, webhook | Route Handler | Every request, if it reads one |

## Snippet

```tsx
// app/page.tsx
import { cacheLife } from 'next/cache'
import { cookies } from 'next/headers'
import { Suspense } from 'react'
import { getPosts } from '@/lib/posts'

async function Posts() {
	'use cache'
	cacheLife('hours')
	return <p>{(await getPosts()).length} posts</p>
}

async function Theme() {
	return <p>{(await cookies()).get('theme')?.value ?? 'light'}</p>
}

export default function Page() {
	return (
		<main>
			<h1>Blog</h1>
			<Posts />
			<Suspense fallback={<p>…</p>}>
				<Theme />
			</Suspense>
		</main>
	)
}
```

## Gotchas

- `<Suspense>` does not make a component dynamic; synchronous work inside it still prerenders.
- A very short `cacheLife` keeps the result out of the shell.

## Sources

- [Rendering philosophy](https://nextjs.org/docs/app/guides/rendering-philosophy)
- [Streaming](https://nextjs.org/docs/app/guides/streaming)
- [Caching](https://nextjs.org/docs/app/getting-started/caching)
