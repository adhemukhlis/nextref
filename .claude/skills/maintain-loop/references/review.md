# Improvement review

For the `improve` area. Every finding is a suggestion that the maintainer decides. Report at most ten, the most useful first, and drop a finding that you cannot support with a file and line or an [experiment](experiments.md).

Give each one: what is wrong now, the change, what it improves with the measured result, and its cost.

## What to look for

- **Own rules**: does `src/` do what `content/` says? A difference means that one of the two is wrong. `appliedHere` in `src/lib/site.ts` must also be true.
- **Ideal implementation**: custom code that a stable Next.js, React, Bun or Web Platform API now covers. Less code is the better result.
- **Hardening**: the security headers and CSP in `next.config.ts`; input limits, `Origin` check and errors in `/mcp` and `/.well-known/search`; the Docker image; workflow permissions.
- **Consistency**: one name, option order and error shape for the same thing across snippets and guides, so that code from two pages fits together.
- **Coding style constraint**: a convention that is followed but not enforced. Find a Biome rule for it, nursery included, or write a GritQL plugin in `biome/`, and prove that a wrong sample fails. Suggest a rule with the number of places it would change.
- **Drift**: facts written by hand in two places, such as page counts in `README.md` and `BRIEF.md`. Derive one from the other, or remove one.

## Not a finding

- Taste without a consequence that you can name.
- Anything under "Not doing" or "Settled" in `BRIEF.md`, in the constraints of `README.md`, or declined in `docs/maintenance.md`.
- An abstraction for one caller, or an option that nobody asked for.
