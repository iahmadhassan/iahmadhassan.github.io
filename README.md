# Ahmad Hassan — Portfolio and Technical Publication

The source for Ahmad Hassan's static-first personal website, engineering portfolio, and technical
publication.

This repository contains the static public architecture for Ahmad Hassan's portfolio and technical
publication. Production content remains intentionally empty until separately reviewed real-content
onboarding begins.

## Stack

- Astro 7 for static routing, content collections, and MDX rendering
- TypeScript with strict project settings
- Tailwind CSS v4 backed by semantic CSS design tokens
- MDX for Git-native Work, Writing, and Research entries
- Sitemap, RSS, robots, and Pagefind for static discovery
- Vitest for unit and isolated Astro integration tests

## Prerequisites

- Node.js 22.23.2 (see `.nvmrc`)
- pnpm 11.18.0

The root-only `pnpm-workspace.yaml` stores pnpm 11 project policy, including exact dependency saving
and the narrowly approved `esbuild` platform setup script.

## Setup

```sh
pnpm install --frozen-lockfile
```

## Commands

| Command              | Purpose                                            |
| -------------------- | -------------------------------------------------- |
| `pnpm dev`           | Start the Astro development server                 |
| `pnpm build`         | Build the static site into `dist/`                 |
| `pnpm build:search`  | Build the site and generate the Pagefind index     |
| `pnpm search:index`  | Generate Pagefind search files from `dist/`        |
| `pnpm search:serve`  | Serve a local Pagefind preview from `dist/`        |
| `pnpm audit:dist`    | Audit generated static artifacts                   |
| `pnpm verify`        | Run the normal local validation sequence           |
| `pnpm release:check` | Run release validation; requires a real `SITE_URL` |
| `pnpm preview`       | Preview the static production build                |
| `pnpm check`         | Run Astro and TypeScript diagnostics               |
| `pnpm test`          | Run the one-shot Vitest suite                      |
| `pnpm format`        | Format supported project files                     |
| `pnpm format:check`  | Check formatting without changing files            |

## Public routes

Current static public surfaces:

```text
/
/work
/writing
/research
/about
/search
404.html
```

Collection detail templates use these route contracts:

```text
/work/[id]
/writing/[id]
/research/[id]
```

Detail routes are statically generated only for entries that satisfy the centralized public-content
policy. Empty collections generate no detail artifact.

Discovery artifacts are generated statically:

```text
/robots.txt
/rss.xml
/sitemap-index.xml
```

`/search` is excluded from sitemap discovery and marked `noindex`; Pagefind search assets are
generated only after the production build.

## Content model

The build-time collections are Work, Writing, and Research. Entries use permanent folder-based IDs,
strict frontmatter, and MDX bodies. Drafts, entries without a publication timestamp, and scheduled
entries are excluded from public queries. Public entries use deterministic publication ordering.

See [Content Authoring](docs/content-authoring.md) for the complete entry layout, schema, date,
scheduling, and MDX heading contracts.

## Time

Publication timestamps represent absolute instants and display in `Asia/Karachi`. Work and Research
chronology dates remain validated `YYYY-MM-DD` strings and are not converted into JavaScript dates.

## JavaScript policy

The site is static-first and uses no hydrated component or client-framework runtime. The existing
theme preference enhancement is the only browser JavaScript on ordinary pages. Search loads
Pagefind's static browser assets only on `/search`.

## Deployment

Set `SITE_URL` to the final HTTPS production origin before running release validation. If no origin
is supplied, the build falls back to `https://portfolio.invalid`, emits safe placeholder discovery
metadata, and blocks release checks.

See [Deployment](docs/deployment.md) for provider-neutral static hosting and release guidance.

## Current content state

Production Work, Writing, and Research collections are intentionally empty until Phase 3R
real-content onboarding. The public architecture is complete, but the portfolio is not
content-complete.

## Phase boundaries

- Phase 3 establishes the public information architecture, indexes, and static detail pipeline.
- Phase 3R adds only real, user-approved portfolio and publication content.
- Phase 4 adds technical publishing enhancements after real content is available for review.
- Phase 5+6 adds static discovery, search, generated-artifact audits, release guards, and CI.

## Architecture constraints

- Astro 7 with strict TypeScript and pnpm
- Tailwind CSS v4 through its Vite plugin and semantic CSS design tokens
- Static Astro routes, collection indexes, and publication-safe detail generation
- Static Astro header and footer driven by centralized site identity configuration
- System, light, and dark theme preferences with an accessible native control
- Print-style foundation with no client-framework hydration
- System typography fallbacks with no third-party font requests
- Static output with no backend, database, authentication, or CMS
- No deployment adapter until server-side behavior is genuinely required
- Development currently uses the master branch.

## Deferred typography work

Local Source Sans 3 and Source Serif 4 assets are deferred to the bounded Phase 1 Slice 1B-B. That
slice will add only authoritative Latin variable font files, their license and provenance records,
measured fallback metrics, and validated preload behavior once the approved transfer budgets can be
met safely. Until then, the application intentionally uses the system fallback stacks defined by
the semantic font tokens.
