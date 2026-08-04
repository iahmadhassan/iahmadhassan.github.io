# Ahmad Hassan — Portfolio and Technical Publication

The source for Ahmad Hassan's static-first personal website, engineering portfolio, and technical
publication.

This repository currently contains the minimal Astro 7 foundation. Content collections, the design
system, publishing features, discovery, and browser-quality gates are being introduced in small,
independently reviewable phases.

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

## Architecture constraints

- Astro 7 with strict TypeScript and pnpm
- Tailwind CSS v4 through its Vite plugin and semantic CSS design tokens
- Static output with no backend, database, authentication, or CMS
- No deployment adapter until server-side behavior is genuinely required
- Development currently uses the master branch.
