# Portfolio Operating Manual

This is the long-term practical handbook for Ahmad Hassan's portfolio and technical publication.
Open this file when you forget how the project works, when you want to add content, when another
agent is editing the repository, or when you are preparing a release.

## Table of Contents

1. [Start Here — What This Project Is](#1-start-here--what-this-project-is)
2. [Architecture Invariants — Do Not Accidentally Break These](#2-architecture-invariants--do-not-accidentally-break-these)
3. [Repository Map](#3-repository-map)
4. [Development Quick Start](#4-development-quick-start)
5. [Content System — Complete Mental Model](#5-content-system--complete-mental-model)
6. [Exact Work Authoring Workflow](#6-exact-work-authoring-workflow)
7. [Exact Writing Authoring Workflow](#7-exact-writing-authoring-workflow)
8. [Exact Research Authoring Workflow](#8-exact-research-authoring-workflow)
9. [How to Draft Without Publishing](#9-how-to-draft-without-publishing)
10. [Images / Media — Complete Workflow](#10-images--media--complete-workflow)
11. [Hero Image vs Figure vs Markdown Image](#11-hero-image-vs-figure-vs-markdown-image)
12. [How to Add Screenshots / Architecture Diagrams / Result Figures](#12-how-to-add-screenshots--architecture-diagrams--result-figures)
13. [How to Add Code](#13-how-to-add-code)
14. [How to Add Tables](#14-how-to-add-tables)
15. [How to Add Callouts](#15-how-to-add-callouts)
16. [How to Add Math](#16-how-to-add-math)
17. [Footnotes / Citations / References](#17-footnotes--citations--references)
18. [Headings / TOC](#18-headings--toc)
19. [Related Content](#19-related-content)
20. [Search](#20-search)
21. [SEO — What Happens Automatically](#21-seo--what-happens-automatically)
22. [RSS](#22-rss)
23. [Print / Save as PDF](#23-print--save-as-pdf)
24. [UI Editing Guide](#24-ui-editing-guide)
25. [Theme System](#25-theme-system)
26. [Site Config](#26-site-config)
27. [How to Change Homepage Focus Areas / Media](#27-how-to-change-homepage-focus-areas--media)
28. [Build Pipeline — What Actually Happens](#28-build-pipeline--what-actually-happens)
29. [Testing Strategy](#29-testing-strategy)
30. [Normal Validation Workflows](#30-normal-validation-workflows)
31. [Release / Deployment Contract](#31-release--deployment-contract)
32. [SITE_URL Explained Very Clearly](#32-site_url-explained-very-clearly)
33. [CI](#33-ci)
34. [Troubleshooting Playbook](#34-troubleshooting-playbook)
35. [Common Mistakes](#35-common-mistakes)
36. [New Entry Pre-Publish Checklist](#36-new-entry-pre-publish-checklist)
37. [File / Field Reference Tables](#37-file--field-reference-tables)
38. [Safe Change Matrix](#38-safe-change-matrix)
39. [Architecture Frozen / Extension Policy](#39-architecture-frozen--extension-policy)
40. [Generated vs Authored Files](#40-generated-vs-authored-files)
41. [Git Workflow](#41-git-workflow)
42. [Agent / AI Coding Instructions](#42-agent--ai-coding-instructions)
43. [Future Content Workflow](#43-future-content-workflow)
44. [Work Case-Study Writing Guide](#44-work-case-study-writing-guide)
45. [Technical Writing Guide](#45-technical-writing-guide)
46. [Research Entry Guide](#46-research-entry-guide)
47. [Image / Alt-Text Guide](#47-image--alt-text-guide)
48. [Final Release Checklist](#48-final-release-checklist)
49. [Known Deferred Work](#49-known-deferred-work)
50. [Known Issues / Quirks](#50-known-issues--quirks)
51. [I Forgot Everything — What Do I Do?](#51-i-forgot-everything--what-do-i-do)

## 1. Start Here — What This Project Is

This repository is Ahmad Hassan's static-first portfolio and technical publication system.

Astro builds the site into static files in `dist/`. Content is authored as MDX in local Git-tracked
collections. At build time, Astro validates frontmatter, filters drafts and scheduled entries,
generates routes, renders MDX, emits metadata, and creates static discovery files. Pagefind then
indexes the built HTML into a static search bundle.

In the browser, the normal application has no client framework, no Astro islands, no hydration, no
backend, no database, no CMS runtime, and no authentication. The intentional browser-JavaScript
exceptions are:

- small inline theme preference behavior;
- Pagefind-owned search JavaScript on `/search` only.

Keep these four areas mentally separate:

- **Application:** Astro, layouts, routes, schemas, publication rules, SEO, search, tests.
- **Content:** Work/Writing/Research MDX entries under `src/content/`.
- **UI:** visual composition, tokens, CSS, homepage polish, media presentation.
- **Deployment:** final host, final domain, `SITE_URL`, static `dist/` upload.

Current production content status: the production Work, Writing, and Research collections are empty.
That is intentional. Real content comes later.

## 2. Architecture Invariants — Do Not Accidentally Break These

These are code-enforced or architecture-critical rules.

- Astro output stays static. Do not add SSR, an adapter, a backend API, database, auth, or CMS unless
  a future architecture review explicitly requires it.
- Production entries live only in `src/content/work/`, `src/content/writing/`, and
  `src/content/research/`.
- Production collection globs are exactly `*/index.mdx`.
- Entry folder names are permanent public IDs and must be lowercase kebab-case.
- Do not add frontmatter `slug`; strict schemas reject unknown fields.
- Route-level templates own the page `<h1>`. MDX bodies should start at `##`.
- Publication visibility goes through `getPublicWork(now)`, `getPublicWriting(now)`, and
  `getPublicResearch(now)`, which compose the Phase 2 publication helpers.
- Do not reimplement draft, scheduled, or missing-publication filtering in pages.
- `publishedAt` and `updatedAt` are absolute instants. `startedOn` and `completedOn` are date-only
  chronology strings.
- Do not use chronology dates as publication dates.
- Writing `canonicalUrl`, when authored, changes the `<link rel="canonical">` only; RSS still points
  to the internal Writing route.
- Writing `heroImage` is supported. Work and Research do not currently have `heroImage`.
- Related content is deterministic and same-collection only.
- Table of contents comes from Astro headings; do not hand-author duplicate TOCs.
- `SITE_URL` is optional for normal builds, but a real release requires a real HTTPS `SITE_URL`.
- Placeholder builds use `https://portfolio.invalid` and intentionally block crawling in
  `robots.txt`.
- Do not edit generated `dist/`, `.astro/`, `node_modules/`, or Pagefind output by hand.

## 3. Repository Map

Important areas:

```text
src/content/              Production content roots; currently .gitkeep only.
src/content.config.ts     Astro collection definitions and loader patterns.
src/components/chrome/    Header, footer, nav, theme control.
src/components/content/   Page headers, empty states, entry-list components.
src/components/media/     Shared image rendering component.
src/components/publishing/Figure.astro
src/components/publishing/Callout.astro
src/components/publishing/Math.astro
src/components/publishing/TableOfContents.astro
src/components/publishing/RelatedContent.astro
src/components/seo/       JSON-LD output helper.
src/config/               Site identity, navigation, homepage media/data, origin handling.
src/layouts/              Base document layout and detail-content layout.
src/lib/content/          IDs, schemas, publication filtering, queries, dates, static paths.
src/lib/media.ts          Vendor-neutral remote image schema.
src/lib/math.ts           KaTeX rendering wrapper.
src/lib/seo/              Robots and JSON-LD helpers.
src/pages/                Public routes, dynamic detail routes, RSS, robots, search.
src/styles/               Tokens, global CSS, technical content CSS, print CSS.
scripts/                  Release-origin guard and generated-dist audit.
tests/                    Unit tests and isolated Astro fixture tests.
docs/                     Content authoring and deployment docs.
.github/workflows/ci.yml CI validation only; no deployment.
```

Especially important files:

### `src/content.config.ts`

Purpose: Defines Work, Writing, and Research collections.

Touch when: adding/changing a collection model after a deliberate content architecture review.

Do not touch when: adding a normal entry or changing UI.

### `src/lib/content/schemas.ts`

Purpose: Exact frontmatter schemas and cross-field validation.

Touch when: the content model itself changes.

Do not touch when: a piece of content is incomplete; fix the content instead.

### `src/lib/content/publication.ts`

Purpose: Draft, missing-date, scheduled-publication filtering and publication sorting.

Touch when: publication semantics change.

Do not touch when: a page is visually wrong.

### `src/lib/content/queries.ts`

Purpose: Named public query wrappers for Work/Writing/Research.

Touch when: public query architecture changes.

Do not touch when: adding content.

### `src/layouts/BaseLayout.astro`

Purpose: Document shell, global metadata, canonical/OG/Twitter/RSS/sitemap discovery, Pagefind
body markers, theme prepaint script.

Touch when: global document metadata or shell contract changes.

Do not touch when: styling one list or one content entry.

### `src/layouts/ContentLayout.astro`

Purpose: Detail page article wrapper and MDX content shell.

Touch when: detail-page structural layout changes.

Do not touch when: changing a schema field.

### `scripts/audit-dist.mjs`

Purpose: Audits generated `dist/` for HTML basics, links, duplicate IDs, sitemap/robots/RSS/search
artifacts, hydration markers, and release placeholder leaks.

Touch when: generated output contract changes.

Do not touch to silence a real output bug.

## 4. Development Quick Start

Runtime requirements:

- Node.js: `22.23.2` from `.nvmrc`; package engine allows `>=22.12.0 <23`.
- pnpm: `11.18.0`; package engine allows `>=11.18.0 <12`.

Install:

```sh
pnpm install --frozen-lockfile
```

Run locally:

```sh
pnpm dev
```

Useful commands from `package.json`:

| Command              | Purpose                                           |
| -------------------- | ------------------------------------------------- |
| `pnpm dev`           | Astro dev server. Search index is not final here. |
| `pnpm build`         | Static Astro build into `dist/`.                  |
| `pnpm build:search`  | Build and then run Pagefind indexing.             |
| `pnpm search:index`  | Run Pagefind against existing `dist/`.            |
| `pnpm search:serve`  | Serve built Pagefind search output.               |
| `pnpm check`         | Astro + TypeScript diagnostics.                   |
| `pnpm test`          | One-shot Vitest suite.                            |
| `pnpm format:check`  | Check formatting.                                 |
| `pnpm audit:dist`    | Audit generated `dist/`.                          |
| `pnpm verify`        | Normal validation chain.                          |
| `pnpm release:check` | Release validation; requires real `SITE_URL`.     |

If you only remember five commands:

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm test
pnpm build:search
```

## 5. Content System — Complete Mental Model

There are three Astro Content Collections:

| Collection | Directory               | Index route | Detail route     |
| ---------- | ----------------------- | ----------- | ---------------- |
| Work       | `src/content/work/`     | `/work`     | `/work/<id>`     |
| Writing    | `src/content/writing/`  | `/writing`  | `/writing/<id>`  |
| Research   | `src/content/research/` | `/research` | `/research/<id>` |

Every entry uses:

```text
src/content/<collection>/<lowercase-kebab-id>/index.mdx
```

The folder name becomes:

- the content ID;
- the detail route parameter;
- the public URL segment.

Example:

```text
src/content/work/example-project/index.mdx
→ id: example-project
→ route: /work/example-project
```

Automatic behavior after adding a valid public entry:

- Astro validates frontmatter during sync/build.
- Public query helpers exclude drafts, missing publication timestamps, and future scheduled entries.
- Index pages and homepage sections receive public entries.
- Detail pages are generated with `[id].astro`.
- MDX body is statically rendered.
- TOC is generated from `##` and `###`.
- Related content appears when same-collection public entries share exact tags.
- Pagefind indexes built HTML after `pnpm search:index`.
- Writing entries enter RSS after they are public.
- Sitemap includes generated public routes.

## 6. Exact Work Authoring Workflow

CODE-ENFORCED PATH:

```text
src/content/work/example-project/index.mdx
```

Route produced when public:

```text
/work/example-project
```

CODE-ENFORCED Work fields:

- `title`: required, 3–120 chars after trim, one line.
- `description`: required, 20–280 chars after trim, one line, no `<` or `>`.
- `publishedAt`: required when `draft` is false or omitted; quoted offset-aware ISO timestamp.
- `updatedAt`: optional; requires `publishedAt`; cannot precede it.
- `draft`: optional boolean, defaults to `false`.
- `tags`: default `[]`; 0–8; each 2–32 chars; lowercase kebab-case; unique.
- `status`: `active`, `paused`, `completed`, `maintained`, or `archived`.
- `role`: required, 2–80 chars after trim, one line.
- `startedOn`: required quoted `YYYY-MM-DD`.
- `completedOn`: optional quoted `YYYY-MM-DD`; required for `completed` and `maintained`.
- `technologies`: default `[]`; 0–12; each 2–40 chars after trim; display case preserved;
  case-insensitive duplicates rejected.

`completedOn`, when present, must be equal to or later than `startedOn`.

COPY/PASTE Work template:

```mdx
---
title: 'Example Project'
description: 'A concise description of the engineering project and the system that was built.'
publishedAt: '2026-08-10T09:00:00+05:00'
draft: true
tags:
  - agentic-ai
  - developer-tools
status: active
role: 'Lead engineer'
startedOn: '2026-08-01'
technologies:
  - TypeScript
  - Astro
---

## Overview

Write the project overview here.

## Problem

Explain the problem.

## Constraints

Explain constraints and tradeoffs.

## Architecture

Describe the architecture.

## Key engineering decisions

Explain important decisions.

## Difficult problems

Show what was hard and how you handled it.

## Results

Use only real, verifiable results.

## Lessons

Document what you learned.
```

RECOMMENDED EDITORIAL STRUCTURE: Overview, Problem, Constraints, Architecture, Decisions,
Implementation, Difficult engineering, Results, Limitations, Lessons.

## 7. Exact Writing Authoring Workflow

CODE-ENFORCED PATH:

```text
src/content/writing/example-article/index.mdx
```

Route produced when public:

```text
/writing/example-article
```

CODE-ENFORCED Writing fields:

- common fields: `title`, `description`, `publishedAt`, `updatedAt`, `draft`, `tags`.
- `canonicalUrl`: optional absolute HTTP/HTTPS URL, max 2,048 chars.
- `heroImage`: optional Writing-only remote image object.

Use `canonicalUrl` only when the article's canonical/source version is somewhere else. Do not use it
for ordinary internal articles. RSS still links to the internal `/writing/<id>/` route.

`heroImage` shape:

```yaml
heroImage:
  src: 'https://cdn.example.com/public/article-image.jpg'
  alt: 'Descriptive alt text for the image'
  width: 1600
  height: 1000
```

COPY/PASTE Writing template:

```mdx
---
title: 'Example Technical Article'
description: 'A concise description of the article, what it explains, and why it matters.'
publishedAt: '2026-08-10T09:00:00+05:00'
draft: true
tags:
  - machine-learning
  - systems
heroImage:
  src: 'https://cdn.example.com/public/article-image.jpg'
  alt: 'Descriptive alt text explaining the article image'
  width: 1600
  height: 1000
---

## Thesis

State the core idea.

## Motivation

Explain why the topic matters.

## Technical explanation

Develop the article.

## Example

Show code, diagrams, or concrete cases.

## Limitations

Be honest about scope.

## References

- Add explicit references when needed.
```

Automatic Writing behavior:

- Article OG type is `article`.
- `article:published_time`, optional `article:modified_time`, and `article:tag` metadata are
  emitted.
- `BlogPosting` JSON-LD is emitted.
- `heroImage`, when present, becomes the social image.
- Public Writing enters RSS.
- Public Writing enters Pagefind after indexing.
- TOC and related writing are generated from headings/tags.
- Print styles apply.

## 8. Exact Research Authoring Workflow

CODE-ENFORCED PATH:

```text
src/content/research/example-study/index.mdx
```

Route produced when public:

```text
/research/example-study
```

CODE-ENFORCED Research fields:

- common fields: `title`, `description`, `publishedAt`, `updatedAt`, `draft`, `tags`.
- `status`: `exploration`, `active`, `completed`, `preprint`, `published`, or `archived`.
- `researchQuestion`: required, 10–280 chars after trim, one line.
- `startedOn`: required quoted `YYYY-MM-DD`.
- `completedOn`: optional quoted `YYYY-MM-DD`; required for `completed`, `preprint`, and
  `published`.
- `paperUrl`: optional absolute HTTP/HTTPS URL; required only when status is `published`.

`preprint` and `published` are distinct. A preprint may have `paperUrl`, but that does not make it
formally published.

COPY/PASTE Research template:

```mdx
---
title: 'Example Research Note'
description: 'A concise description of the research question, experiment, and current evidence.'
publishedAt: '2026-08-10T09:00:00+05:00'
draft: true
tags:
  - evaluation
  - machine-learning
status: exploration
researchQuestion: 'How can this system be evaluated under realistic constraints?'
startedOn: '2026-08-01'
---

## Research question

Restate the question.

## Motivation

Explain why the question matters.

## Method

Describe the approach.

## Experimental setup

Describe data, environment, metrics, and protocol.

## Results

Show only evidence you actually have.

## Limitations

Explain limits and uncertainty.

## Conclusion

Summarize carefully.

## References

- Add references here.
```

## 9. How to Draft Without Publishing

Use:

```yaml
draft: true
```

Draft entries may omit `publishedAt`:

```yaml
title: 'Draft Article'
description: 'A draft article description that satisfies the schema length requirement.'
draft: true
tags: []
```

Scheduled entries use a future `publishedAt`:

```yaml
publishedAt: '2099-01-01T09:00:00+05:00'
draft: false
```

An entry becomes public only when all are true at build time:

- `draft` is false or omitted;
- `publishedAt` exists;
- `publishedAt` is not in the future relative to the build publication instant.

The build publication instant is captured once by `src/lib/content/build-time.ts` and passed into
the query layer.

## 10. Images / Media — Complete Workflow

Current media model is vendor-neutral remote media:

- `src`: public absolute HTTP/HTTPS URL.
- `alt`: required meaningful one-line alt text.
- `width`: positive intrinsic pixel integer.
- `height`: positive intrinsic pixel integer.

You do not need to commit remote image files for authored remote media.

The homepage currently uses UploadThing public CDN URLs from `xweuy90tpt.ufs.sh` in
`src/config/homepage.ts`. The schema is still vendor-neutral for content. The repeated focus-area
image is temporary UI/media configuration, not production content architecture.

## 11. Hero Image vs Figure vs Markdown Image

### Hero image

Supported only in Writing frontmatter. Purpose: lead/title/feed/social image for a Writing entry.

```yaml
heroImage:
  src: 'https://cdn.example.com/public/article-image.jpg'
  alt: 'Descriptive alt text'
  width: 1600
  height: 1000
```

### Figure

Use for semantic images inside MDX bodies: screenshots, diagrams, result plots, etc.

Import from any entry at `src/content/<collection>/<id>/index.mdx`:

```mdx
import Figure from '../../../components/publishing/Figure.astro';
```

Example:

```mdx
<Figure
  src="https://cdn.example.com/public/architecture.webp"
  alt="Architecture diagram showing the parser feeding semantic analysis and bytecode generation"
  width={1600}
  height={900}
  caption="The compiler pipeline from source text to bytecode."
  credit="Diagram by Ahmad Hassan"
/>
```

Figure lazy-loads, preserves natural aspect ratio, and does not crop.

### Markdown image

Basic MDX/Markdown image syntax may render:

```md
![Short useful alt text](https://cdn.example.com/public/image.webp)
```

Use Figure instead when dimensions, caption, credit, or layout stability matter.

## 12. How to Add Screenshots / Architecture Diagrams / Result Figures

Workflow:

1. Export the image.
2. Check the actual pixel `width` and `height`.
3. Upload to a public media host.
4. Open the URL in a private/incognito browser tab to confirm it is public.
5. Write meaningful alt text.
6. Use `Figure`.
7. Add caption/credit if they help.
8. Run validation and inspect locally.

Project screenshot:

```mdx
<Figure
  src="https://cdn.example.com/public/project-screen.webp"
  alt="Screenshot of the project dashboard showing pipeline status and error summaries"
  width={1440}
  height={900}
  caption="Operational dashboard view for the system."
/>
```

Architecture diagram:

```mdx
<Figure
  src="https://cdn.example.com/public/architecture.svg"
  alt="Architecture diagram showing requests moving through validation, planning, execution, and audit"
  width={1600}
  height={900}
  caption="High-level system architecture."
/>
```

Research plot:

```mdx
<Figure
  src="https://cdn.example.com/public/result-plot.webp"
  alt="Line chart comparing validation accuracy across three experiment settings"
  width={1200}
  height={800}
  caption="Accuracy comparison across experiment settings."
/>
```

## 13. How to Add Code

Use fenced code blocks with a language identifier:

````md
```ts
export function add(left: number, right: number): number {
  return left + right;
}
```

```python
def add(left: int, right: int) -> int:
    return left + right
```

```rust
fn add(left: i32, right: i32) -> i32 {
    left + right
}
```

```sh
pnpm check
```
````

Current behavior:

- Shiki highlighting runs at build time through Astro's Markdown/MDX pipeline.
- Code blocks horizontally scroll on screen.
- Print CSS wraps code for paper/PDF.

Not currently implemented:

- copy button;
- filename bar;
- line numbers.

## 14. How to Add Tables

Use normal Markdown tables:

```md
| Model   | Accuracy | Macro AUC |
| ------- | -------: | --------: |
| Agent A |     0.61 |      0.84 |
| Agent B |     0.68 |      0.87 |
```

Screen behavior: wide tables scroll horizontally inside the content area.

Print behavior: tables are rendered as real tables, headers repeat where the browser supports it,
and rows try to avoid page breaks.

For very wide tables, consider splitting into two smaller tables or moving secondary details into
prose.

## 15. How to Add Callouts

Import:

```mdx
import Callout from '../../../components/publishing/Callout.astro';
```

Allowed `kind` values:

- `note`
- `important`
- `warning`

Examples:

```mdx
<Callout>This is a default note.</Callout>

<Callout kind="important" title="Design constraint">
  The verifier runs before execution.
</Callout>

<Callout kind="warning">This result should not be interpreted as a production guarantee.</Callout>
```

Use callouts sparingly. If everything is important, nothing is.

## 16. How to Add Math

Import:

```mdx
import Math from '../../../components/publishing/Math.astro';
```

Inline:

```mdx
The loss is <Math tex={String.raw`L = -\sum_i y_i \log p_i`} />.
```

Display:

```mdx
<Math
  display
  tex={String.raw`
\operatorname*{arg\,min}_{\theta} \frac{1}{n}\sum_{i=1}^{n} \ell(f_\theta(x_i), y_i)
`}
/>
```

Current behavior:

- KaTeX renders at build time.
- There is no client math runtime.
- `throwOnError: true`; invalid TeX fails the build.
- `trust: false`.
- TeX is limited to 10,000 characters.
- Wide display equations horizontally scroll.

Do not use `$...$` or `$$...$$`; the current supported system is the explicit `Math` component.

## 17. Footnotes / Citations / References

Use native Markdown footnotes:

```md
This needs a note.[^latency]

[^latency]: Latency was measured locally and should be rerun in the final deployment environment.
```

Current citation strategy is explicit and simple:

```md
## References

- Author, "Title," source, year.
- Dataset or tool documentation link.
```

Not currently present:

- BibTeX;
- CSL;
- automatic citation formatting;
- bibliography engine.

## 18. Headings / TOC

The route template owns the `<h1>`. In MDX, start at:

```md
## Main section

### Subsection

#### Body-only sub-subsection
```

TOC behavior:

- `##` creates top-level TOC items.
- `###` creates nested TOC items.
- `####` is valid body structure but excluded from TOC.
- Generated footnote heading `footnote-label` is excluded.
- TOC renders only when there are at least two TOC headings.

Astro generates heading IDs. Do not manually duplicate the TOC.

## 19. Related Content

Related content is same-collection only:

- Work detail relates to Work.
- Writing detail relates to Writing.
- Research detail relates to Research.

Algorithm:

1. Current entry must have at least one tag.
2. Candidate cannot be the current entry.
3. Candidate must share at least one exact tag.
4. Sort by shared tag count descending.
5. Tie-break by publication time descending.
6. Tie-break by ID ascending.
7. Limit defaults to 3.

Practical consequence: choose tags thoughtfully, but do not game them.

## 20. Search

Search route:

```text
/search
```

Pagefind indexes built static HTML, not the dev server directly.

Workflow:

```sh
pnpm build
pnpm search:index
```

or:

```sh
pnpm build:search
```

Search preview:

```sh
pnpm search:serve
```

Search index scope:

- meaningful `<main>` content is marked for Pagefind;
- noindex pages are ignored;
- `/search` is noindex and ignored;
- `/404` is noindex;
- header/footer chrome is not intended as result content.

Pagefind JS is allowed only for search functionality.

## 21. SEO — What Happens Automatically

`BaseLayout.astro` centralizes:

- title;
- meta description;
- robots meta;
- canonical;
- sitemap discovery;
- RSS discovery;
- Open Graph;
- Twitter metadata;
- optional JSON-LD;
- optional social image metadata.

Homepage emits restrained `ProfilePage` JSON-LD.

Writing details emit:

- article Open Graph type;
- article published/modified/tag metadata;
- `BlogPosting` JSON-LD;
- optional social image from `heroImage`;
- external canonical when `canonicalUrl` exists.

Authors provide:

- title;
- description;
- publication dates;
- tags;
- optional Writing canonical URL;
- optional Writing hero image.

The system generates the rest.

## 22. RSS

RSS path:

```text
/rss.xml
```

RSS includes Writing only.

It uses:

- `getBuildPublicationInstant()`;
- `getPublicWriting(now)`.

Therefore it excludes drafts, unscheduled drafts, missing publication timestamps, and future
scheduled Writing.

RSS contains summary metadata only, not full MDX body.

After adding real Writing, inspect `dist/rss.xml` after build.

## 23. Print / Save as PDF

Print CSS lives in `src/styles/print.css`.

Current behavior:

- navigation/theme control/skip link hidden;
- print palette forced light;
- content typography adjusted;
- TOC hidden;
- related content hidden;
- figures remain and avoid page breaks where possible;
- tables print semantically;
- code wraps for print;
- math remains rendered;
- footnotes and References remain part of the document;
- Search UI is hidden in print.

Use browser Print → Save as PDF. Final PDF QA should happen after real content exists.

## 24. UI Editing Guide

UI polish should generally stay in visual files, not content infrastructure.

| Want to edit                                      | Go here                                                           |
| ------------------------------------------------- | ----------------------------------------------------------------- |
| Homepage composition                              | `src/pages/index.astro`, `src/config/homepage.ts`                 |
| Header                                            | `src/components/chrome/SiteHeader.astro`                          |
| Footer                                            | `src/components/chrome/SiteFooter.astro`                          |
| Primary nav labels/order                          | `src/config/navigation.ts`, `src/components/chrome/SiteNav.astro` |
| Theme control                                     | `src/components/chrome/ThemeControl.astro`                        |
| Global colors/fonts/width tokens                  | `src/styles/tokens.css`                                           |
| Global element rules/fonts/Tailwind theme adapter | `src/styles/global.css`                                           |
| Technical article body styles                     | `src/styles/content.css`                                          |
| Print styles                                      | `src/styles/print.css`                                            |
| Detail page wrapper                               | `src/layouts/ContentLayout.astro`                                 |
| Document shell/metadata                           | `src/layouts/BaseLayout.astro`                                    |
| Entry list rows                                   | `src/components/content/*EntryItem.astro`                         |
| Shared image element                              | `src/components/media/EditorialImage.astro`                       |
| Search page                                       | `src/pages/search.astro`                                          |

Do not rewrite schemas, publication utilities, or SEO utilities just to change visuals.

## 25. Theme System

User-facing modes:

- `system`
- `light`
- `dark`

Storage key:

```text
theme
```

`BaseLayout.astro` runs a tiny prepaint script. `ThemeControl.astro` owns the select control and
localStorage synchronization.

Current DOM behavior:

- explicit `light`/`dark` sets `data-theme`;
- `system` removes `data-theme`;
- CSS handles light/dark variables in `tokens.css`.

Style both themes by editing semantic variables, not by adding a JS framework.

## 26. Site Config

Site identity config:

```text
src/config/site.ts
```

Current fields:

- `name`
- `location`
- `timeZone`
- `role`
- `brandStatement`
- `description`

Homepage media/focus config:

```text
src/config/homepage.ts
```

Navigation config:

```text
src/config/navigation.ts
```

Content entries are not site identity config. Do not put Work/Writing/Research entry data in
`siteConfig`.

## 27. How to Change Homepage Focus Areas / Media

Path:

```text
src/config/homepage.ts
```

Current data:

- `portrait`: Ahmad portrait.
- `focusAreas`: exactly four focus-area objects.

Each focus area has:

- `label`
- `description`
- `image`

Homepage media is validated by `remoteImageSchema`. Current homepage media must use:

```text
https://xweuy90tpt.ufs.sh/f/
```

The repeated focus-area image is intentional temporary UI/media configuration. Replace during UI
polish, not content architecture work.

## 28. Build Pipeline — What Actually Happens

```text
MDX files under src/content/
↓
Astro glob loaders with createContentId()
↓
strict schema validation
↓
public query helpers filter draft/missing/future entries
↓
static paths are created from entry.id
↓
MDX renders through Astro
↓
TOC and related content are computed
↓
BaseLayout emits SEO/search metadata
↓
Astro writes dist/
↓
Pagefind indexes dist/
↓
audit-dist validates generated output
↓
release check verifies real SITE_URL and release-safe output
```

## 29. Testing Strategy

Major test areas:

- `tests/content/ids.test.ts`: content ID rules.
- `tests/content/schemas.test.ts`: frontmatter schemas.
- `tests/content/publication.test.ts`: draft/scheduled/publication sorting.
- `tests/content/source-layout.test.ts`: production content layout.
- `tests/content/astro-content.test.ts`: real Astro content fixtures.
- `tests/content/build-time.test.ts`: build instant behavior.
- `tests/content/queries.test.ts`: public collection queries.
- `tests/content/static-paths.test.ts`: static path generation.
- `tests/content/dates.test.ts`: date formatting.
- `tests/content/astro-routes.test.ts`: isolated dynamic route fixture.
- `tests/content/astro-publishing.test.ts`: isolated MDX publishing fixture.
- `tests/content/math.test.ts`: KaTeX wrapper.
- `tests/content/headings.test.ts`: TOC heading rules.
- `tests/content/related.test.ts`: related content algorithm.
- `tests/content/print.test.ts`: print CSS contracts.
- `tests/config/site-origin.test.ts`: origin validation.
- `tests/output/seo-contract.test.ts`: SEO/search source contracts.

`tests/fixtures/` contains synthetic MDX for tests only. It is not production content.

## 30. Normal Validation Workflows

Before committing normal code/content:

```sh
pnpm install --frozen-lockfile
ASTRO_TELEMETRY_DISABLED=1 pnpm exec astro sync
pnpm check
pnpm format:check
pnpm test
ASTRO_TELEMETRY_DISABLED=1 pnpm build
pnpm search:index
pnpm audit:dist
git diff --check
```

After adding Work/Writing/Research:

```sh
ASTRO_TELEMETRY_DISABLED=1 pnpm exec astro sync
pnpm test
ASTRO_TELEMETRY_DISABLED=1 pnpm build
pnpm search:index
pnpm audit:dist
```

After changing UI:

```sh
pnpm check
pnpm format:check
ASTRO_TELEMETRY_DISABLED=1 pnpm build
pnpm search:index
pnpm audit:dist
```

After changing publishing infrastructure:

```sh
pnpm check
pnpm test
ASTRO_TELEMETRY_DISABLED=1 pnpm build
pnpm search:index
pnpm audit:dist
```

Before deployment:

```sh
SITE_URL=https://real-domain.example pnpm release:check
```

## 31. Release / Deployment Contract

The deployable output is:

```text
dist/
```

Provider-neutral workflow:

1. Choose a static host.
2. Configure `SITE_URL` to the final HTTPS origin.
3. Run:

   ```sh
   SITE_URL=https://real-domain.example pnpm release:check
   ```

4. Deploy `dist/`.
5. Verify canonical URLs, robots, sitemap, RSS, Search, and 404 on the real origin.

Do not deploy a placeholder-origin build as final production.

## 32. SITE_URL Explained Very Clearly

Development:

```text
SITE_URL optional
fallback = https://portfolio.invalid
robots.txt = Disallow: /
```

Production:

```text
SITE_URL=https://your-real-domain.example
```

`SITE_URL` controls:

- canonical URLs;
- Open Graph URLs;
- sitemap URLs;
- robots sitemap link;
- RSS site link.

Release guard rejects:

- missing `SITE_URL`;
- `localhost`;
- `127.0.0.1`;
- `.invalid`;
- non-HTTPS;
- credentials/query/hash.

## 33. CI

Workflow:

```text
.github/workflows/ci.yml
```

Runs on:

- `push`
- `pull_request`

Validates:

- frozen install;
- Astro sync;
- Astro check;
- formatting;
- tests;
- build;
- Pagefind index;
- dist audit.

CI uses `SITE_URL=https://portfolio.invalid` for structural validation and does not deploy.

## 34. Troubleshooting Playbook

### My new Work entry does not appear

Likely cause: `draft: true`, missing `publishedAt`, future `publishedAt`, invalid folder ID, or
schema failure.

Check:

```sh
ASTRO_TELEMETRY_DISABLED=1 pnpm exec astro sync
```

Do not change publication utilities. Fix the entry.

### My Writing article does not appear

Likely cause: draft, missing/future `publishedAt`, invalid tags, invalid `heroImage`, or malformed
frontmatter.

Check sync/build. Then inspect `/writing` after build.

### My scheduled article does not appear

That is correct. Future `publishedAt` means scheduled and non-public until a build after that time.

### Build rejects frontmatter

Read the exact schema error. Unknown fields are rejected. Common mistakes: `slug`, `featured`,
uppercase tags, date-only `publishedAt`, unquoted YAML timestamps, invalid status.

### My image does not show

Check the URL is public, uses HTTP/HTTPS, and the dimensions are positive integers. For homepage
media, URL must match the configured UploadThing host/path.

### Figure build fails

Check `src`, `alt`, `width`, `height`, optional one-line `caption`, optional one-line `credit`, and
the import path.

### Math build fails

KaTeX has `throwOnError: true`. Check TeX syntax. Use `String.raw`.

### TOC missing

TOC renders only with at least two `##`/`###` headings. `####` is body-only.

### Related content missing

Related content requires same-collection public entries with shared exact tags.

### Search cannot find my new page

Run:

```sh
pnpm build
pnpm search:index
```

`pnpm dev` does not represent the final Pagefind index.

### RSS does not contain my Writing

RSS includes public Writing only. Check draft, `publishedAt`, future scheduling, and build time.

### Sitemap missing route

Detail routes appear only for public entries. `/search` and `/404` are intentionally excluded.

### `release:check` rejects `SITE_URL`

Use a real HTTPS origin with no credentials, query, or hash. Do not use `.invalid` or localhost.

### Astro says collection is empty

Expected while production collections contain only `.gitkeep`. It stops once public entries exist.

### Test fixture failures mention `spawnSync pnpm EPERM`

In the managed Codex sandbox, fixture tests that spawn local Astro subprocesses can be blocked. This
is environmental. Do not skip or weaken the tests. Run the direct fixture commands locally/CI.

## 35. Common Mistakes

Do not:

- use uppercase, underscores, spaces, or nested folders for content IDs;
- add `slug` frontmatter;
- write an MDX `#` heading;
- use unquoted timestamps;
- use date-only `publishedAt`;
- guess image dimensions;
- use vague alt text like `image`;
- add fake `canonicalUrl`;
- edit generated `dist/`;
- commit `dist/` or `.astro/`;
- use `Date.now()` in new publication logic;
- bypass public query helpers;
- add `heroImage` to Work or Research;
- edit `tests/fixtures/` as production content;
- expect final search in `pnpm dev`;
- deploy with `portfolio.invalid`;
- add unnecessary Astro hydration/client frameworks.

## 36. New Entry Pre-Publish Checklist

Authoring-time:

- [ ] folder ID is lowercase kebab-case;
- [ ] path is `src/content/<collection>/<id>/index.mdx`;
- [ ] title is 3–120 chars;
- [ ] description is 20–280 chars and has no angle brackets;
- [ ] `publishedAt` is quoted, complete, uppercase `T`, offset-aware;
- [ ] tags are lowercase kebab-case and unique;
- [ ] collection-specific metadata is valid;
- [ ] images have meaningful alt text;
- [ ] image dimensions are exact;
- [ ] MDX body starts at `##`;
- [ ] citations/references checked;
- [ ] links checked.

Production release:

- [ ] `pnpm check`;
- [ ] `pnpm test`;
- [ ] `pnpm build:search`;
- [ ] `pnpm audit:dist`;
- [ ] mobile checked;
- [ ] light/dark checked;
- [ ] print checked;
- [ ] Pagefind checked;
- [ ] RSS checked if Writing changed;
- [ ] `SITE_URL=https://real-domain.example pnpm release:check`.

## 37. File / Field Reference Tables

### Collection reference

| Collection | Directory                             | Route            |
| ---------- | ------------------------------------- | ---------------- |
| Work       | `src/content/work/<id>/index.mdx`     | `/work/<id>`     |
| Writing    | `src/content/writing/<id>/index.mdx`  | `/writing/<id>`  |
| Research   | `src/content/research/<id>/index.mdx` | `/research/<id>` |

### Publishing components

| Component | Import from MDX entry                          | Use                                           |
| --------- | ---------------------------------------------- | --------------------------------------------- |
| Figure    | `../../../components/publishing/Figure.astro`  | semantic image with dimensions/caption/credit |
| Callout   | `../../../components/publishing/Callout.astro` | note/important/warning aside                  |
| Math      | `../../../components/publishing/Math.astro`    | build-time KaTeX                              |

### Common fields

| Field         | Collections  | Required?             |
| ------------- | ------------ | --------------------- |
| `title`       | all          | yes                   |
| `description` | all          | yes                   |
| `publishedAt` | all          | required unless draft |
| `updatedAt`   | all          | optional              |
| `draft`       | all          | defaults false        |
| `tags`        | all          | defaults []           |
| `heroImage`   | Writing only | optional              |

## 38. Safe Change Matrix

| I want to change...            | Go to                                          |
| ------------------------------ | ---------------------------------------------- |
| site name/description/location | `src/config/site.ts`                           |
| homepage focus areas           | `src/config/homepage.ts`                       |
| add Work                       | `src/content/work/<id>/index.mdx`              |
| add Writing                    | `src/content/writing/<id>/index.mdx`           |
| add Research                   | `src/content/research/<id>/index.mdx`          |
| global colors/fonts/widths     | `src/styles/tokens.css`                        |
| global element CSS             | `src/styles/global.css`                        |
| article/body typography        | `src/styles/content.css`                       |
| print                          | `src/styles/print.css`                         |
| SEO metadata architecture      | `src/layouts/BaseLayout.astro`, `src/lib/seo/` |
| search page                    | `src/pages/search.astro`                       |
| related algorithm              | `src/lib/content/related.ts`                   |
| TOC algorithm                  | `src/lib/content/headings.ts`                  |
| schemas                        | `src/lib/content/schemas.ts`                   |
| release origin guard           | `scripts/verify-site-origin.mjs`               |
| dist audit                     | `scripts/audit-dist.mjs`                       |

## 39. Architecture Frozen / Extension Policy

Current engineering is stable/frozen. Add future features only when real content proves a need.

Do not add by default:

- CMS;
- database;
- auth;
- analytics;
- runtime API;
- client framework;
- automatic bibliography engine;
- complex search backend;
- AI recommendations.

## 40. Generated vs Authored Files

Authored:

- `src/`
- `docs/`
- `tests/`
- `scripts/`
- `.github/workflows/`
- config files
- `.env.example`

Generated/dependency:

- `dist/`
- `.astro/`
- `node_modules/`
- `dist/pagefind/`

Do not manually edit generated HTML.

## 41. Git Workflow

Simple workflow:

```sh
git status --short --untracked-files=all
pnpm check
pnpm test
pnpm build:search
pnpm audit:dist
git diff --check
git diff
```

Then commit only after reviewing the diff. Staging/committing/pushing should remain user-controlled.

## 42. Agent / AI Coding Instructions

Give future agents this safety preamble:

```text
Before editing, inspect the actual repository. Preserve the static-first Astro architecture.
Do not add fake production content. Do not change schemas/publication logic for UI polish.
Do not add dependencies unless a real bug requires it. Do not stage, commit, or push unless
explicitly authorized. Keep production content separate from tests/fixtures. Use existing public
query helpers, media schemas, and SITE_URL release contract. Run validation and report sandbox-only
limitations separately from application failures.
```

## 43. Future Content Workflow

1. Choose the content piece.
2. Gather facts, evidence, dates, screenshots, diagrams, and links.
3. Create MDX with `draft: true`.
4. Upload/select public media.
5. Author the body.
6. Preview locally.
7. Validate.
8. Remove `draft: true` or set `draft: false`.
9. Run Pagefind indexing.
10. Release.

Adding a content entry should usually not require application-code changes.

## 44. Work Case-Study Writing Guide

EDITORIAL RECOMMENDATION, not schema:

- Context
- Problem
- Constraints
- Architecture
- Decisions
- Implementation
- Difficult engineering
- Evaluation/results
- Limitations
- Lessons

Avoid résumé bullet dumps. Show evidence, tradeoffs, and what you personally did.

## 45. Technical Writing Guide

EDITORIAL RECOMMENDATION:

- clear question/thesis;
- motivation;
- technical explanation;
- examples/code;
- evidence;
- limitations;
- references.

Be precise and useful. Do not pad.

## 46. Research Entry Guide

EDITORIAL RECOMMENDATION:

- research question;
- hypothesis if relevant;
- methodology;
- dataset if applicable;
- experimental protocol;
- metrics;
- results;
- limitations;
- reproducibility notes;
- references.

Do not overstate results. Keep `preprint` and `published` distinct.

## 47. Image / Alt-Text Guide

Alt text describes what the image communicates.

Bad:

```text
image
```

Better:

```text
Architecture diagram showing the parser feeding semantic analysis, bytecode generation, and the virtual machine
```

Caption explains what the reader should understand. Credit states where the asset came from.

## 48. Final Release Checklist

- [ ] real `SITE_URL` set;
- [ ] `pnpm release:check` passes;
- [ ] no `portfolio.invalid` output;
- [ ] robots allows crawling;
- [ ] sitemap correct;
- [ ] RSS correct;
- [ ] Search works;
- [ ] 404 noindex;
- [ ] canonical correct;
- [ ] OG previews checked;
- [ ] real content reviewed;
- [ ] images load;
- [ ] mobile checked;
- [ ] desktop checked;
- [ ] light mode checked;
- [ ] dark mode checked;
- [ ] print checked;
- [ ] external links checked;
- [ ] Pagefind relevance checked;
- [ ] no draft/future accidental publication.

## 49. Known Deferred Work

Intentionally later:

- UI/media polish;
- final homepage focus-area images;
- favicon/logo;
- real host/domain deployment;
- Work/Writing/Research/About content;
- final content-based manual QA;
- real-content Lighthouse/social-preview/RSS/Pagefind relevance checks.

Temporary homepage focus-area image reuse remains UI/media work, not an engineering defect.

## 50. Known Issues / Quirks

- Production collections are empty, so Astro reports no-match/empty collection warnings. This is
  expected until real entries are added.
- In the managed Codex sandbox, tests that spawn `pnpm exec astro ...` from inside Vitest can fail
  with `spawnSync pnpm EPERM`. This is environmental. Normal local/CI expectation is that the full
  suite runs.
- `pnpm dev` does not create the final Pagefind index. Use `pnpm build:search`.

## 51. I Forgot Everything — What Do I Do?

Run the site:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Add Work:

```text
src/content/work/my-project/index.mdx
```

Add Writing:

```text
src/content/writing/my-article/index.mdx
```

Add Research:

```text
src/content/research/my-study/index.mdx
```

Add a body image:

```mdx
import Figure from '../../../components/publishing/Figure.astro';
```

Validate:

```sh
pnpm check
pnpm test
pnpm build:search
pnpm audit:dist
```

Release:

```sh
SITE_URL=https://real-domain.example pnpm release:check
```

If something feels mysterious, check: schema error, draft status, `publishedAt`, folder ID,
Pagefind indexing, and `SITE_URL`.
