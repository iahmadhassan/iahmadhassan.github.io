# Portfolio

<p align="center">
  <img src="./public/images/avatar.png" width="96" alt="Ahmad Hassan" />
</p>

Personal technical portfolio and publishing system for Ahmad Hassan.

This repository contains a static Astro site for presenting Work, Writing, and Research entries with
Git-native MDX authoring. It includes the content contracts, publication filtering, technical prose
components, static discovery artifacts, search indexing, release checks, and CI validation needed to
operate the site deliberately.

## Status

- Application infrastructure: complete
- UI and media polish: ongoing
- Production content: intentionally pending
- Deployment: provider and production domain pending

The repository is currently a personal portfolio system, not an open-source community project.

## Architecture

```text
MDX content
  ↓
Astro Content Collections
  ↓
Publication filtering and deterministic sorting
  ↓
Static routes
  ↓
SEO, RSS, sitemap, robots, and Pagefind
  ↓
dist/
```

The site is static-first. Normal Astro pages do not use framework hydration or Astro islands. The
theme selector uses a small inline enhancement, and Pagefind loads browser JavaScript only for the
static `/search` page.

## Core capabilities

### Content

- Work, Writing, and Research collections
- Folder-based permanent content IDs
- MDX-only entry bodies
- Strict frontmatter schemas
- Draft, unscheduled, and scheduled-publication filtering
- Publication ordering by validated timestamp

### Publishing

- Syntax-highlighted code through Astro/Shiki
- Figures, tables, and callouts
- Static KaTeX mathematics
- Footnotes and citation-friendly structure
- Table of contents and heading navigation
- Related-content utilities
- Print-oriented long-document styling

### Discovery

- Canonical URL handling
- Open Graph and Twitter metadata
- JSON-LD helpers
- RSS
- Sitemap
- Robots output
- Static Pagefind search
- Generated-output audit scripts

### Engineering

- Astro static output
- Strict TypeScript
- Tailwind CSS v4 with semantic design tokens
- Vitest unit and isolated Astro fixture tests
- Release-origin guard
- CI validation workflow
- No backend, database, authentication, CMS, or deployment adapter

## Technology

The package manifest is the source of truth for exact versions. Major technologies include:

- Astro
- TypeScript
- Tailwind CSS
- MDX
- Vitest
- KaTeX
- Pagefind
- Shiki via Astro

## Repository structure

```text
.
├── .github/
│   └── workflows/
├── docs/
├── public/
│   └── images/
├── scripts/
├── src/
│   ├── assets/
│   │   └── fonts/
│   ├── components/
│   ├── config/
│   ├── content/
│   ├── layouts/
│   ├── lib/
│   ├── pages/
│   └── styles/
├── tests/
├── .env.example
├── instruction.md
├── package.json
├── pnpm-lock.yaml
└── README.md
```

Generated directories such as `dist/`, `.astro/`, and package-manager dependencies are not part of
the maintained source tree.

## Content authoring

Production entries use folder-per-entry MDX:

```text
src/content/work/<id>/index.mdx
src/content/writing/<id>/index.mdx
src/content/research/<id>/index.mdx
```

The `<id>` segment is the permanent public identifier. Content is only published when it passes the
schema, draft, schedule, and publication-timestamp rules.

Authoring references:

- [Operating manual](instruction.md) — complete owner workflow and repository rules
- [Content authoring contract](docs/content-authoring.md) — schema, dates, media, and MDX rules
- [Deployment contract](docs/deployment.md) — release and static-hosting guidance

## Development

Requirements:

- Node.js `22.23.2` as recorded in `.nvmrc`
- pnpm `11.18.0`

Install dependencies:

```sh
pnpm install --frozen-lockfile
```

Start local development:

```sh
pnpm dev
```

Run the normal validation checks:

```sh
pnpm check
pnpm test
pnpm build
```

Build the site and generate the static search index:

```sh
pnpm build:search
```

Run release validation with a real production origin:

```sh
SITE_URL=https://example.com pnpm release:check
```

`https://portfolio.invalid` is a development placeholder only. It is intentionally blocked by the
release guard.

## Scripts

| Command              | Purpose                                               |
| -------------------- | ----------------------------------------------------- |
| `pnpm dev`           | Start the Astro development server                    |
| `pnpm build`         | Build static output into `dist/`                      |
| `pnpm build:search`  | Build the site and generate Pagefind search files     |
| `pnpm search:index`  | Generate Pagefind files from an existing `dist/`      |
| `pnpm search:serve`  | Serve a local Pagefind preview                        |
| `pnpm audit:dist`    | Audit generated static artifacts                      |
| `pnpm verify`        | Run the normal local validation sequence              |
| `pnpm release:check` | Verify a production origin and run release validation |
| `pnpm preview`       | Preview the built site                                |
| `pnpm check`         | Run Astro and TypeScript diagnostics                  |
| `pnpm test`          | Run the one-shot Vitest suite                         |
| `pnpm format`        | Format supported project files                        |
| `pnpm format:check`  | Check formatting without writing files                |

## Testing

The test suite protects:

- Content ID generation and source-layout rules
- Collection schemas and date contracts
- Publication filtering and sorting
- Query and static-path behavior
- Real Astro MDX fixtures
- Technical publishing helpers
- SEO and generated-output contracts
- Release-origin validation

Some tests spawn isolated Astro fixture builds to verify actual framework behavior rather than only
plain-object utilities.

## Release model

The site builds to static files in `dist/` and can be served by any static host. A production
release requires `SITE_URL` to be set to the final HTTPS origin. Release checks verify the origin,
build the site, generate search output, and audit generated artifacts.

No deployment provider is hard-coded in this repository.

## Author

Ahmad Hassan

## License

No open-source license has been specified.
