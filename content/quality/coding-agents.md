---
title: Coding Agents
description: Give agents one set of rules, a view of the running app, and commands that check their work
order: 3
updated: 2026-12-27
---

Agents write old Next.js from memory. Give them current rules and checks.

## Rules

- Write `AGENTS.md` yourself: commands, constraints and nextcontext. If a tool reads only `CLAUDE.md`, put `@AGENTS.md` there.
- Set `agentRules: false` in `next.config.ts`, or `next dev` adds a block that sends agents to the full docs.
- Prefer `AGENTS.md` to a skill; it scored better in Next.js evals.
- Install the Next.js MCP server, so agents see errors and routes.
- Reuse the dev server: its URL is in `.next/dev/lock`.
- Agents finish only when lint, typecheck, build and tests pass.

## Decision

| The agent needs | Use |
| --- | --- |
| Which way to choose | nextcontext, one `.md` page per decision |
| The same, offline | The nextcontext skill |
| An API option nextcontext does not cover | `llms.txt` in `node_modules/next/dist/docs/` |
| Current errors and logs | MCP `get_errors`, `get_logs` |
| Whether the code compiles | MCP `get_compilation_issues` |
| What the page looks like | Playwright |

## Snippet

```json
{
	"mcpServers": {
		"next-devtools": {
			"command": "bunx",
			"args": ["next-devtools-mcp@latest"]
		}
	}
}
```

```md
Before writing Next.js code, read https://nextcontext.vercel.app/llms.txt,
find the task under "By task" and fetch the .md pages it lists.

- Bun only. Run `bun run typecheck`, `bun run build` and `bun test` before finishing.
- Next.js 16 with Cache Components: no `dynamic` or `revalidate` exports, and `proxy.ts` for request logic.
```

```bash
bunx skills add https://nextcontext.vercel.app
```

## Gotchas

- `next dev` also adds an upgrade block; `experimental: { agentUpgrade: false }` removes it.
- Save the first snippet as `.mcp.json`. To update the skill, add it again.
- `get_errors` and `get_page_metadata` need an open browser page.
- `/_next/mcp` exists only in `next dev`; never expose it.

## Sources

- [agentRules](https://nextjs.org/docs/app/api-reference/config/next-config-js/agentRules)
- [AI coding agents](https://nextjs.org/docs/app/guides/ai-agents)
- [Next.js MCP server](https://nextjs.org/docs/app/guides/mcp)
- [Agent Skills](https://agentskills.io/specification)
