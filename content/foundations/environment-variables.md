---
title: Environment Variables
description: Validate variables once, keep them server-only, and know which are fixed at build time
order: 5
updated: 2026-12-27
---

Read variables from one validated, server-only module.

## Rules

- Validate with Valibot in `lib/env.ts` and import `env` everywhere else. Name each variable: passing all of `process.env` resets `'use cache: remote'` on deploy.
- Import it in `register()` so a bad value shows at startup.
- Prefix only public values with `NEXT_PUBLIC_`. `next build` inlines them.
- For a value that changes per deployment, `await connection()` under `<Suspense>` before reading it.
- Keep `.env*` files in the root and out of Git, except `.env.example`, which lists every variable with a placeholder.

## Do / Don't

| Do | Don't |
| --- | --- |
| Write `process.env.NEXT_PUBLIC_ID` in full | Alias `process.env` or use a dynamic key: not inlined |
| Pass a runtime value to the client as a prop | Rebuild per environment |
| Use `.env` files | Use `env` in `next.config.ts`; it always reaches the bundle |

## Snippet

```ts
// lib/env.ts
import 'server-only'
import * as v from 'valibot'

const schema = v.object({
	DATABASE_URL: v.pipe(v.string(), v.url()),
	SESSION_SECRET: v.pipe(v.string(), v.minLength(32)),
})

export const env = v.parse(schema, {
	DATABASE_URL: process.env.DATABASE_URL,
	SESSION_SECRET: process.env.SESSION_SECRET,
})
```

```ts
// instrumentation.ts
export async function register(): Promise<void> {
	await import('@/lib/env')
}
```

```txt
# .gitignore
.env*
!.env.example
```

## Gotchas

- The scaffold ignores `.env.example`; add line two.
- A throw in `register()` does not stop `next start`; it answers 500, so add a health check.
- `next build` evaluates page modules, so pages importing `env` need the variables at build.
- A variable read during prerendering keeps its build value until the next render.
- First match wins: `process.env`, `.env.<NODE_ENV>.local`, `.env.local` (skipped in `test`), `.env.<NODE_ENV>`, `.env`.
- Escape `$` in a value as `\$`.

## Sources

- [Environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Instrumentation](https://nextjs.org/docs/app/guides/instrumentation)
- [connection](https://nextjs.org/docs/app/api-reference/functions/connection)
