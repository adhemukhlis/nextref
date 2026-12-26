# Maintenance

Log of `maintain-loop` passes, newest first.

## 2026-12-27

- Next.js 16.5.3, Biome 2.6.12, Bun 1.5.0, MCP 2026-07-28
- Reviewed: discoverable/llms-txt-markdown, discoverable/metadata-seo, mutations/server-actions, routing/file-conventions, security/csp-security-headers, assets/images-fonts-scripts, assets/web-vitals-analytics, caching/cache-life-tags, caching/caching-cache-components, caching/cdn-caching
- Updates: `actions/checkout` v7 without persisted credentials
- Features: no new stable feature; `staleTimes` and `unstable_rethrow` moved to `watch`, `env` in `next.config.ts` to `dont`
- Improve: snippets reach the database through `lib/`; `Vary: Accept` rule for Markdown endpoints; when to use `connection()`; origin from the Vercel domain, baked in with `compiler.defineServer`; `/mcp` stops reading a body at 1 MiB; removed the `maintain-loop` script
- Writing: API names in inline code, "visitor" for people who use a site
- Redundancy: naming and `params` rules now on one page each; 22 overlap pairs left, short rules that each page needs alone
- Open: AI crawler names and the AI Catalog version (not checked against their sources); the Docker image (not built, no Docker daemon)
