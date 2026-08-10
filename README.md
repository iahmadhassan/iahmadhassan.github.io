<p align="center">
  <img src="./public/images/avatar.png" width="100" alt="Ahmad Hassan" />
</p>

<h1 align="center"><font color="#0f172a" face="monospace">Ahmad Hassan Portfolio</font></h1>

<p align="center">
  Static personal publishing platform built on Astro
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.1.6-BC52EE?style=flat-square&logo=astro&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Vitest" src="https://img.shields.io/badge/Tests-240%20passing-6E9F18?style=flat-square&logo=vitest&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.x-5FA04E?style=flat-square&logo=node.js&logoColor=white" />
  <img alt="pnpm" src="https://img.shields.io/badge/pnpm-11.18-F69220?style=flat-square&logo=pnpm&logoColor=white" />
</p>

<hr />

A deliberate engineering grade portfolio designed for presenting Work, Writing, and Research. Content is authored in MDX, validated through strict schemas, filtered by publication state, and emitted as fully static HTML with zero runtime dependencies, no external CMS, no database, and no deployment adapter.

## System Status

| System Component | Operational State |
| Architecture Core | Complete |
| User Interface Polish | Active Progress |
| Production Content | Pending |
| Production Domain | Pending |

This repository is structured as a private publishing system rather than an open source community project.

<hr />

## System Architecture

```text
[ MDX Content Sources ]
          │
          ▼
[ Astro Content Collections with Schemas ]
          │
          ▼
[ Publication Filtering and Validation Rules ]
          │
          ▼
[ Static Page Generator ]
          │
          ▼
[ Static Distribution Output ]  ========>  [ Pagefind Search Index ]
```

The system is static first. Main pages load zero framework JavaScript. The theme toggle uses a lightweight inline script block. Pagefind loads browser JavaScript exclusively on the search page.

<hr />

## Core Capabilities

### Content Engine

- Work, Writing, and Research content collections
- Folder based content layout with permanent public identifiers
- MDX content bodies
- Strict Zod schemas for metadata validation
- Draft, unscheduled, and scheduled publication filters
- Deterministic timestamp based publication sorting

### Publishing Pipeline

- Syntax highlighted code blocks via Astro Shiki (using GitHub Light and GitHub Dark)
- Static KaTeX math compilation
- Native figures, tables, and callout components
- Footnotes and citation friendly layouts
- Automated table of contents with header tracking
- Related content discovery utilities
- Print optimized stylesheet rules

### Discovery and Metadata

- Outer canonical URL generation per page entry
- Open Graph and Twitter card tags
- JSON LD structured data profiles
- Automated RSS feed generation
- Automated XML sitemaps
- Custom robots configuration
- Static Pagefind index searching
- Build artifact verification suite

### Verification and Safety

- Astro static target compiler
- Strict TypeScript enforcement
- Tailwind CSS v4 styling architecture
- Vitest test suite and isolated build fixtures
- Continuous integration validation rules
- Site origin validation guard
- Distribution auditor checking output directories

<hr />

## Technology Stack

| Dependency | Purpose |
| Astro 7 | Static site compiler |
| TypeScript 6 | Static type system |
| Tailwind CSS v4 | Style compilation |
| MDX | Component driven content |
| Shiki | Static syntax highlighting |
| KaTeX | Static equation layout |
| Pagefind | Client side static search |
| Vitest | Isolation testing framework |

<hr />

## Repository Topology

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml                  # Validation pipeline
├── docs/
│   ├── content-authoring.md        # Content guidelines
│   └── deployment.md               # Deploy guidelines
├── public/
│   └── images/
│       └── avatar.png
├── scripts/
│   ├── audit-dist.mjs              # Dist validation script
│   └── verify-site-origin.mjs     # Domain validation script
├── src/
│   ├── assets/
│   │   └── fonts/                  # Self hosted fonts
│   ├── components/                 # Shared UI elements
│   ├── config/                     # Configuration properties
│   ├── content/                    # MDX source directories
│   │   ├── work/
│   │   ├── writing/
│   │   └── research/
│   ├── layouts/                    # HTML structure shells
│   ├── lib/                        # Engine and publication rules
│   ├── pages/                      # Target entry routes
│   └── styles/                     # Core CSS rules
├── tests/                          # Automated check cases
├── instruction.md                  # System manual
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

Build outputs, cache folders, and package dependencies are excluded from source control.

<hr />

## Development Environment

Requirements: Node.js 22.23.2, pnpm 11.18.0

```sh
# Setup packages
pnpm install --frozen-lockfile

# Dev server local run
pnpm dev

# System validation verify
pnpm verify
```

<hr />

## Commands Reference

| Script Execution | Output Description |
| pnpm dev | Runs the dev environment |
| pnpm build | Compiles static pages to the dist directory |
| pnpm build:search | Compiles pages and builds the search index |
| pnpm search:index | Compiles Pagefind index files |
| pnpm search:serve | Serves search outputs locally |
| pnpm preview | Previews production builds |
| pnpm check | Runs diagnostic checks |
| pnpm test | Runs Vitest validation suite |
| pnpm format | Executes Prettier format pass |
| pnpm format:check | Verifies formatting rules |
| pnpm audit:dist | Evaluates compiled HTML assets |
| pnpm verify | Executes clean test pipeline |
| pnpm release:check | Validates production builds |

For production compilation:

```sh
SITE_URL=https://example.com pnpm release:check
```

The system blocks builds if using the development placeholder domain.

<hr />

## Content Authoring Specification

Content entries are structured in folder bundles containing index files:

```text
src/content/work/<id>/index.mdx
src/content/writing/<id>/index.mdx
src/content/research/<id>/index.mdx
```

The folder identifier represents the permanent public resource locator. Entries are compiled when they pass Zod validation, are marked active, and match chronological publishing windows.

### Reference Manuals

- [Operating Manual](instruction.md)
- [Content Guidelines](docs/content-authoring.md)
- [Deployment Specification](docs/deployment.md)

<hr />

## Testing Details

The check suite executes 240 tests across 17 spec files checking:

- Asset folder paths and resource identifier routing
- Validation schemas and frontmatter rules
- Publication schedules and filter options
- Output page structures
- Isolated fixture compilations
- Dynamic prose component output
- Meta tag mappings
- Security domains

The suite triggers separate build threads to verify compiler behaviour.

<hr />

## Repository Owner

Ahmad Hassan

<hr />

## Licensing Rules

No open source license has been specified.
