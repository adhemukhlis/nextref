---
title: File Conventions
description: Every special file and folder name in the App Router, and where it goes
order: 1
updated: 2026-12-27
---

In `app/`, folders are URL segments and these file names have a meaning.

## Outline

| File in any segment | Role |
| --- | --- |
| `page.tsx` | UI of the URL |
| `route.ts` | [HTTP endpoint](/endpoints/route-handlers) |
| `layout.tsx` | UI that persists; the root one has `<html>` |
| `template.tsx` | Layout that remounts |
| `loading.tsx` | [Suspense fallback](/data/streaming-suspense) |
| `error.tsx` | [Error boundary](/errors/error-handling), `'use client'` |
| `not-found.tsx` | `notFound()` UI; at the root, also unknown URLs |
| `default.tsx` | Fallback of a [slot](/routing/parallel-intercepting-routes) |
| `icon`, `opengraph-image`, `sitemap` | [Metadata](/discoverable/sitemap-robots-og) |

| File in one place | Role |
| --- | --- |
| `app/global-error.tsx` | Replaces a failed root layout |
| `app/robots.ts`, `manifest.ts`, `favicon.ico` | Metadata |
| `src/proxy.ts` | [Runs before routes](/endpoints/proxy) |
| `src/instrumentation.ts`, `instrumentation-client.ts` | [Observability](/operate/observability) |

| Folder | URL |
| --- | --- |
| `[slug]`, `[...slug]`, `[[...slug]]` | [Dynamic](/routing/dynamic-routes) |
| `(group)`, `@slot` | Not in the URL |
| `(.)photo` | Intercepts `photo` |
| `_private` | Never a route |

## Rules

- Make a route public with `page.tsx` or `route.ts`, never both in one segment. Other files stay private.
- Use `template` instead of `layout` only when children must remount on navigation.
- Know the nesting: `layout` > `template` > `error` > `loading` > `not-found` > `page` or child segment.
- Type props with the global `PageProps<'/route'>` and `LayoutProps<'/route'>`, and await `params`.

## Snippet

```txt
app/
  layout.tsx           every page
  page.tsx             /
  (shop)/
    layout.tsx         /cart only
    cart/page.tsx      /cart
  blog/[slug]/page.tsx /blog/hello
```

## Gotchas

- `error.tsx` misses errors of the `layout` beside it; the parent's catches them.

## Sources

- [Project structure](https://nextjs.org/docs/app/getting-started/project-structure)
- [File-system conventions](https://nextjs.org/docs/app/api-reference/file-conventions)
