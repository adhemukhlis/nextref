# Glossary

One name per concept, and one page that explains it. Other pages use the name and link that page.

`check:content` fails when prose in `content/` uses a word from the Avoid column. Code, inline code and `## Sources` are not checked. Separate words with commas.

| Term                    | Meaning                                                                    | Avoid                                                 | Explained in                      |
| ----------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------- |
| static shell            | HTML of one page that is prerendered and sent at once                      | static skeleton                                       | caching/static-shell-ppr          |
| App Shell               | Prefetched part that links to the same route share                         | application shell                                     | navigation/link-prefetching       |
| prerender               | Render before a request, at build time or on revalidation                  | pre-render, statically generate, statically generated | foundations/mental-model          |
| runtime data            | Data from the incoming request: cookies, headers, `params`, `searchParams` | -                                                     | data/request-apis                 |
| revalidate              | Refresh cached data in Next.js, by time or by tag                          | cache busting                                         | mutations/revalidation            |
| purge                   | Remove a response from a CDN                                               | -                                                     | caching/cdn-caching               |
| Cache Components        | The caching model with `'use cache'`                                       | cache component model                                 | caching/caching-cache-components  |
| Server Component        | Component that renders only on the server                                  | RSC component                                         | components/server-client-boundary |
| Client Component        | Component behind `'use client'`                                            | client-side component                                 | components/server-client-boundary |
| Server Action           | Server Function called from a form or an event                             | server mutation, form action handler                  | mutations/server-actions          |
| Route Handler           | HTTP endpoint in `route.ts`                                                | API route, API routes, API endpoint                   | endpoints/route-handlers          |
| Proxy                   | Per-request logic in `proxy.ts`                                            | edge middleware                                       | endpoints/proxy                   |
| Data Access Layer (DAL) | Server-only module that checks access and returns the data                 | data layer, repository layer                          | security/data-access-layer        |
| sign in, sign out       | Start and end a session                                                    | log in, log out, logon                                | security/authentication           |
| environment variable    | Setting read from the environment                                          | env var, env vars                                     | foundations/environment-variables |
| visitor                 | Person who uses the site; "user" is an account                             | end user, end-user                                    | -                                 |
