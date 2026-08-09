# Ahmad Hassan — Portfolio and Technical Publication

The source for Ahmad Hassan's static-first personal website, engineering portfolio, and technical
publication.

This repository currently contains the Astro 7 foundation, semantic design tokens, and a static
application shell. Content collections, publishing features, discovery, and browser-quality gates
are being introduced in small, independently reviewable phases.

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

| Command             | Purpose                                 |
| ------------------- | --------------------------------------- |
| `pnpm dev`          | Start the Astro development server      |
| `pnpm build`        | Build the static site into `dist/`      |
| `pnpm preview`      | Preview the static production build     |
| `pnpm check`        | Run Astro and TypeScript diagnostics    |
| `pnpm format`       | Format supported project files          |
| `pnpm format:check` | Check formatting without changing files |

## Content authoring

See [Content Authoring](docs/content-authoring.md) for collection layouts, frontmatter contracts,
and publication rules.

## Architecture constraints

- Astro 7 with strict TypeScript and pnpm
- Tailwind CSS v4 through its Vite plugin and semantic CSS design tokens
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
