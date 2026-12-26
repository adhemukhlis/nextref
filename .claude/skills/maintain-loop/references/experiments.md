# Experiments

Test a claim about behaviour instead of assuming it. For findings before triage, for changes before they land, and to look for gaps that nobody reported.

## What needs an experiment

| Claim | Proof |
| --- | --- |
| "X happens when Y": rendering, caching, headers, status codes, navigation | Run it |
| "This is faster, smaller or more stable" | Measure before and after |
| "This input is handled" | Send it |
| An API exists, is stable or is deprecated | The official docs; no experiment |
| Wording, structure | Reading; no experiment |

## Method

1. Write down the claim, and the result that would prove it wrong. Without such a result it is not a test.
2. Build two variants that differ in one thing: the current state and the proposal.
3. Confirm that the test can fail: the current state must show the problem. If it does not, check the setup, then drop the finding.
4. Use a production build for timing, caching, prefetching and headers. `next dev` behaves differently.
5. Repeat a timing at least five times and compare medians. A difference inside the spread is no difference.
6. Change one factor at a time when you look for a cause. After three refuted causes, stop and record the finding as **not reproduced**.
7. When the result contradicts the docs, first look for a mistake in the setup. If it holds, report both as an **Ask**, with the versions.

## Where to run

- **A claim in `content/`**: a scratch app in a temporary directory, with the `next` version of this repository and the options from its `next.config.ts` that affect the claim, such as `cacheComponents` and `partialPrefetching`. Paste the snippet from the page, so that the experiment tests what readers copy.
- **A change to this site**: `git worktree add --detach <temporary directory>`, then `bun install --frozen-lockfile` there. The checkout stays clean, also for `report`. Afterwards run `git worktree remove` on it.

A result from this site alone does not support a general rule in `content/`: reproduce it in a scratch app first.

Keep measuring scripts outside the app, because `next build` type-checks them. Give each wait and script a time limit. Use a free port, and stop every server you started. Leave processes you did not start alone. Send test traffic to localhost only: read the deployed site, but do not probe or load it.

## Which tool

| Question | Tool |
| --- | --- |
| A function in `src/lib/` with odd input | `bun test` |
| What a user or agent gets: page, header, status, navigation | Playwright test in `e2e/` |
| Try a page by hand before you write the test | Playwright MCP |
| Why a page is slow or shifts; Lighthouse; network and console | Chrome DevTools MCP |
| Routes, compile errors and runtime errors of `next dev` | Next.js DevTools MCP |
| Follow a failing browser test step by step | `bun run test:e2e:ui`, for the maintainer |

When the MCP tools are not in the session, write a short script with `chromium` from `@playwright/test` and `channel: 'chrome'`. Do not skip the experiment.

## Look for gaps

In a full pass and for `improve`, pick two or three from this list that the last pass in `docs/maintenance.md` did not try:

- `/mcp` and `/.well-known/search`: empty, very long, wrong type, Unicode, repeated parameters, an unknown method or protocol version
- Page paths: trailing slash, upper case, encoded characters, `.md` on a path that does not exist
- `Accept`: several types, `q` values, none
- Navigation: slow network, offline, back and forward, JavaScript off
- Display: narrow screen, 200% zoom, dark mode, keyboard only, print
- Agent view: can an agent reach the right page with only `llms.txt`, only search, or only MCP?
- A snippet from a page reviewed in this pass, run in a scratch app

## Keep the result

- A confirmed bug in this site gets a test that fails before the fix and passes after it.
- A confirmed fact that the docs do not state goes to `docs/maintenance.md` with the versions. It enters `content/` only as an **Ask**.
- Record refuted ideas in the log too, so that no later pass tries them again.
- The log is public. Report an unfixed security problem to the maintainer only.
- Delete the scratch app. Do not commit experiment code, except as a test.
