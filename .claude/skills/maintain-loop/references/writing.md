# Writing and redundancy

For `content/`, and for the other Markdown and comments in the repository.

The aim is fewer tokens with the same decisions. Every edit must keep the meaning: compare the old and new text rule by rule, and keep each condition, limit and exception. If a shorter line loses one, keep the longer line.

## Concise technical English

- One idea per sentence, about 20 words at most.
- Start a rule with a verb: "Return the popular URLs from `generateStaticParams`."
- Present tense, active voice. Name who acts when it matters: "Next.js replaces the header."
- State the rule, then the reason in a few words, only when the reason helps to apply it.
- Say what to do. Use "Don't" for a mistake that agents make.
- Use the common word: "use", not "utilize"; "to", not "in order to".
- Remove words that add nothing: "simply", "just", "very", "note that", "it is important to".
- Remove hedges, unless the doubt is real. Then say what it depends on.
- Keep articles and linking words. "Move read into helper" is shorter, but harder to read than "Move the read into a helper".
- Use one term per concept, from `docs/glossary.md`. Do not vary words for style.
- Put API names, files and values in inline code, spelled as in the source.
- Prefer a table for "if X, use Y", and a list for rules. Use prose for the lead only.

| Before | After |
| --- | --- |
| It is important to note that you should always make sure to validate the input | Validate the input |
| The header will be replaced by Next.js in the case of prerendered routes | On prerendered routes, Next.js replaces the header |
| You can utilize `updateTag` in order to have users see their own changes | Call `updateTag`, so users see their own change |

Check grammar as well: articles, agreement, and what "it" and "this" refer to.

## Redundancy

An agent often loads one page alone, so repetition is not always waste. Decide by what the reader loses:

| Overlap | Do |
| --- | --- |
| The same sentence twice on one page | Remove one |
| An explanation on two pages | Keep it on the page that owns the topic; leave a short rule and a link on the other |
| A short rule that the page needs to be correct alone | Keep it, with the same meaning and terms on both pages |
| Two rules that differ or contradict | Fix this first: check the official source, then correct both |
| A guide that restates a reference page | Link the page under `## Applies`; keep only the step |
| A definition repeated in several places | Move it to `docs/glossary.md`, and use the term |

`bun run check:overlap` lists lines that share many words. It finds candidates, not errors, and misses the same idea in other words. For that, compare the pages listed together in one task in `src/lib/tasks.ts`: an agent loads them together, so repetition there costs the most.

## Prevent it

- Before you write a rule, search for it: `grep -rn "<API name>" content/`. If a page owns it, link that page.
- When a concept appears on a second page, add it to `docs/glossary.md`: the term, what it means here, the words to avoid, and the page that explains it. `check:content` then rejects the avoided words.
- Use the official Next.js term where there is one; check it with `grep` in `node_modules/next/dist/docs/app/`.
- Add only words that are always wrong here to the Avoid column. A word with a second, correct use makes the check fail on good text.
- Facts that code knows, such as counts, versions and URLs, come from code or stay in one file.
