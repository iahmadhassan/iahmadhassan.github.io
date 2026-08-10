<p align="center">
  <img src="./public/images/avatar.png" width="100" alt="Ahmad Hassan" />
</p>

<h1 align="center">Ahmad Hassan — Portfolio</h1>

<p align="center">
  Static personal portfolio and technical publishing system built on Astro.
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.1.6-BC52EE?style=flat-square&logo=astro&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Vitest" src="https://img.shields.io/badge/Tests-240%20passing-6E9F18?style=flat-square&logo=vitest&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.x-5FA04E?style=flat-square&logo=node.js&logoColor=white" />
  <img alt="pnpm" src="https://img.shields.io/badge/pnpm-11.18-F69220?style=flat-square&logo=pnpm&logoColor=white" />
</p>

---

A deliberate, engineering-grade portfolio for presenting Work, Writing, and Research. Content is authored in MDX, validated through strict schemas, filtered by publication state, and emitted as fully static HTML — with no runtime, no CMS, no database, and no deployment adapter.

## Status

| Area                       | State                          |
| -------------------------- | ------------------------------ |
| Application infrastructure | ✅ Complete                    |
| UI & media polish          | 🔄 Ongoing                     |
| Production content         | ⏳ Intentionally pending       |
| Deployment domain          | ⏳ Provider and origin pending |

> This is a personal portfolio system, not an open-source community project.

---

## Architecture

```
MDX content  ─────────────────────────────────────────────────┐
                                                               │
  src/content/{work,writing,research}/<id>/index.mdx          │
                          │                                    │
                          ▼                                    │
          Astro Content Collections + strict schemas           │
                          │                                    │
                          ▼                                    │
     Publication filtering (draft / schedule / timestamp)      │
                          │                                    │
                          ▼                                    │
              Static routes  ─────────────────────────────────┤
                          │                                    │
                          ▼                                    │
    SEO · Open Graph · JSON-LD · RSS · Sitemap · Robots       │
                          │                                    │
                          ▼                                    │
                        dist/  ◄──────────────────────────────┘
                          │
                          ▼
              Pagefind static search index
```

The site is **static-first**. Normal pages ship zero framework JavaScript. The theme toggle uses a small inline script; Pagefind loads browser JS exclusively on `/search`.

---

## Capabilities

<details open>
<summary><strong>Content</strong></summary>

- Three top-level collections: **Work**, **Writing**, **Research**
- Folder-per-entry layout with permanent public IDs
- MDX-only entry bodies
- Strict Zod frontmatter schemas
- Draft, unscheduled, and scheduled-publication filtering
- Deterministic timestamp-based publication ordering

</details>

<details open>
<summary><strong>Publishing</strong></summary>

- Syntax-highlighted code via Astro/Shiki (light `github-light` · dark `github-dark`)
- Static KaTeX mathematics rendering
- Figures, tables, and callout components
- Footnotes and citation-friendly structure
- Auto-generated table of contents with heading navigation
- Related-content utilities
- Print-optimised long-document stylesheet

</details>

<details open>
<summary><strong>Discovery</strong></summary>

- Canonical URL handling per entry
- Open Graph + Twitter Card metadata
- JSON-LD structured data
- RSS feed (`/rss.xml`)
- Auto-generated XML sitemap
- `robots.txt` output
- Static Pagefind full-text search
- Generated-output audit scripts

</details>

<details open>
<summary><strong>Engineering</strong></summary>

- Astro `output: 'static'` — zero server runtime
- Strict TypeScript throughout
- Tailwind CSS v4 with a semantic design-token layer
- Vitest unit tests + isolated Astro fixture builds
- CI validation workflow (`.github/workflows/ci.yml`)
- Release-origin guard — blocks builds against non-HTTPS or placeholder origins
- Dist auditor verifies generated artifact contracts

</details>

---

## Tech Stack

| Technology                                     | Role                                     |
| ---------------------------------------------- | ---------------------------------------- |
| [Astro 7](https://astro.build)                 | Static site framework                    |
| [TypeScript 6](https://www.typescriptlang.org) | Type safety across all source            |
| [Tailwind CSS v4](https://tailwindcss.com)     | Utility-first styling with design tokens |
| [MDX](https://mdxjs.com)                       | Richly-composed content format           |
| [Shiki](https://shiki.style)                   | Zero-runtime syntax highlighting         |
| [KaTeX](https://katex.org)                     | Static math rendering                    |
| [Pagefind](https://pagefind.app)               | Static full-text search                  |
| [Vitest](https://vitest.dev)                   | Fast unit and fixture testing            |

---

## Repository Structure

```
.
├── .github/
│   └── workflows/
│       └── ci.yml                  # CI pipeline
├── docs/
│   ├── content-authoring.md        # Authoring contract
│   └── deployment.md               # Release and hosting guidance
├── public/
│   └── images/
│       └── avatar.png
├── scripts/
│   ├── audit-dist.mjs              # Generated-output auditor
│   └── verify-site-origin.mjs     # Release-origin guard
├── src/
│   ├── assets/
│   │   └── fonts/                  # Self-hosted Lato
│   ├── components/                 # Astro UI components
│   ├── config/                     # Site-wide constants
│   ├── content/                    # MDX content collections
│   │   ├── work/
│   │   ├── writing/
│   │   └── research/
│   ├── layouts/                    # Page shell layouts
│   ├── lib/                        # Publication logic and utilities
│   ├── pages/                      # File-based routes
│   └── styles/                     # Global CSS and design tokens
├── tests/                          # Vitest test suite (240 tests)
├── instruction.md                  # Owner operating manual
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

> `dist/`, `.astro/`, and `node_modules/` are generated and not part of the source tree.

---

## Getting Started

**Requirements:** Node.js `22.23.2` (see `.nvmrc`) · pnpm `11.18.0`

```sh
# Install dependencies
pnpm install --frozen-lockfile

# Start development server
pnpm dev

# Full local validation pass
pnpm verify
```

---

## Commands

| Command              | Description                                     |
| -------------------- | ----------------------------------------------- |
| `pnpm dev`           | Start the Astro dev server                      |
| `pnpm build`         | Emit static output to `dist/`                   |
| `pnpm build:search`  | Build site and generate Pagefind index          |
| `pnpm search:index`  | Index an existing `dist/` with Pagefind         |
| `pnpm search:serve`  | Preview search locally                          |
| `pnpm preview`       | Serve the production `dist/` locally            |
| `pnpm check`         | Astro + TypeScript diagnostics                  |
| `pnpm test`          | Run the full Vitest suite (one-shot)            |
| `pnpm format`        | Auto-format all source files                    |
| `pnpm format:check`  | Check formatting without writing                |
| `pnpm audit:dist`    | Audit generated static artifacts                |
| `pnpm verify`        | Full local validation sequence                  |
| `pnpm release:check` | Production-origin validation + full release run |

**Production release:**

```sh
SITE_URL=https://example.com pnpm release:check
```

> `https://portfolio.invalid` is the development placeholder. The release guard explicitly blocks it.

---

## Content Authoring

Entries live in folder-per-entry MDX files. The folder name is the permanent public URL segment:

```
src/content/work/<id>/index.mdx
src/content/writing/<id>/index.mdx
src/content/research/<id>/index.mdx
```

Content is published only when it satisfies schema validation, is not in draft state, passes the scheduled-publication timestamp, and has a valid publication date. See the authoring docs for the complete contract.

**References:**

- [`instruction.md`](instruction.md) — Owner operating manual and repository rules
- [`docs/content-authoring.md`](docs/content-authoring.md) — Schema, dates, media, and MDX authoring contract
- [`docs/deployment.md`](docs/deployment.md) — Release process and static-hosting guidance

---

## Testing

The suite runs 240 tests across 17 files covering:

- Content ID generation and folder-layout rules
- Collection schema validation and date contracts
- Publication filtering, sorting, and query behaviour
- Static-path generation
- Real Astro MDX fixture builds (isolated from production content)
- Technical prose component rendering
- SEO and generated-output contracts
- Release-origin guard validation

Several test files spawn real Astro builds in isolation to verify actual framework behaviour rather than mocking it.

---

## Author

**Ahmad Hassan**

---

## License

No open-source license has been specified.
