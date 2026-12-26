---
title: Private and Remote Caches
description: When 'use cache' is not enough: a shared store, or a per-visitor browser cache
order: 3
updated: 2026-12-27
---

Start with `'use cache'`; switch only when needed.

## Rules

- Read cookies outside; pass the value in.
- Use `'use cache: remote'` for shared request-time data whose source is rate-limited or takes over 50 ms.
- Key remote entries on values with few variants (language, currency), never user ids.
- Use `'use cache: private'` only when the server may not store the data, or the cookie read cannot move out.
- When self-hosting, configure a `remote` handler that shares tag state (`refreshTags`, `updateTags`); the default is in memory.

## Decision

| Property | `'use cache'` | `remote` | `private` |
| --- | --- | --- | --- |
| Stored in | Server memory | Your handler | Browser memory |
| Shared by | Everyone, one instance | Everyone | Nobody |
| In the static shell | Yes | Yes | No |
| Reads cookies | No | No | Yes |

## Snippet

```tsx
// lib/prices.ts
import 'server-only'
import { cacheLife } from 'next/cache'
import { db } from '@/lib/db'

export async function getPrice(id: string, currency: string) {
	'use cache: remote'
	cacheLife('hours')
	return db.getPrice(id, currency)
}

// app/products/_components/price.tsx, under <Suspense>
import { cookies } from 'next/headers'
import { getPrice } from '@/lib/prices'

export async function Price({ id }: { id: string }) {
	const currency = (await cookies()).get('currency')?.value ?? 'USD'
	return <p>{await getPrice(id, currency)}</p>
}
```

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
	cacheComponents: true,
	cacheHandlers: { remote: require.resolve('./cache-handlers/remote.js') },
}

export default nextConfig
```

## Gotchas

- `private` and `remote` scopes cannot nest in each other.
- Entries survive deploys only if cached code reads `process.env` by name and `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` stays the same.

## Sources

- [use cache: remote](https://nextjs.org/docs/app/api-reference/directives/use-cache-remote)
- [use cache: private](https://nextjs.org/docs/app/api-reference/directives/use-cache-private)
- [cacheHandlers](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheHandlers)
