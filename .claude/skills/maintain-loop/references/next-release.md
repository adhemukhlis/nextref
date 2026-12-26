# Next.js release

For the `features` and `deprecated` areas.

## Diff the docs

The `next` package ships its docs, so two versions can be compared offline. Before the update, copy them to a temporary directory:

```bash
cp -R node_modules/next/dist/docs "$TMPDIR/next-docs-before"
```

After the update:

```bash
diff -rq "$TMPDIR/next-docs-before/app" node_modules/next/dist/docs/app
```

Read the diff of each changed file that `docs/syllabus-inventory.tsv` marks `core` or `dont`. Skip the `pages/` tree. Before 16.5 the directories had number prefixes, such as `01-app`.

Look first at files that exist on one side only, and at changed `version:` lines in the frontmatter: those are the new, removed, deprecated and newly stable features.

When the update was applied earlier, and the old docs are gone, unpack the old version instead: `npm pack next@<old version>` in a temporary directory. Take that version from `docs/maintenance.md`, or from the history of `bun.lock`.

## Is it stable?

All of these must hold:

- It is in the version under the `latest` tag on npm.
- Its page has no `version: experimental`, `canary`, `draft`, `unstable` or `legacy` in the frontmatter.
- It needs no flag under `experimental` in `next.config.ts`, and its name has no `unstable_`.

Otherwise it is **Watch**. Also check the rows already marked `watch`: list those that became stable.

## Give it a place

1. Classify each new official page in `docs/syllabus-inventory.tsv`: `core`, `dont`, `watch` or `skip`. `docs/syllabus.md` defines them.
2. Ask what decision it changes. No decision means no text, because this site is not a mirror of the docs.
3. Prefer a line on the page that owns the topic to a new page. A new page is an **Ask**.
4. If it replaces the recommended way, change the rule, the snippet and every page that uses the old way in the same commit.
5. Verify it in code: `check:snippets` compiles snippets, but only a scratch app shows behaviour. See [experiments.md](experiments.md).

After a new minor version, update `site.nextVersion` in `src/lib/site.ts`, the version in `AGENTS.md`, and the version and counts in `docs/syllabus.md`.

## Other standards

These have no lockfile. Check them when a full pass runs:

- MCP: compare the latest revision at `https://modelcontextprotocol.io/specification/latest` with `modernVersion` in `src/lib/mcp.ts`.
- AI Catalog, MCP Server Card and Agent Skills: the `specVersion` and schema URLs in `src/lib/catalogs.ts`, `src/lib/mcp.ts` and `src/lib/skill.ts`.
- `robots.ts`: names of AI crawlers.
