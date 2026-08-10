# Content Authoring

This guide is the authoring contract for the site's build-time content collections. The schemas are
strict: unlisted frontmatter fields are rejected.

## Collections

- `work` describes engineering projects and the author's role and project chronology.
- `writing` contains technical articles and publication metadata.
- `research` records research questions, progress, and publication status without overstating the
  evidence.

## Entry Layout

Every entry uses exactly this layout:

```text
src/content/<collection>/<id>/index.mdx
```

For example, a synthetic Work entry would live at:

```text
src/content/work/synthetic-system/index.mdx
```

- Author MDX only; `.md` and uppercase extension variants are unsupported.
- The filename must be `index.mdx` beneath exactly one ID folder.
- The folder name is the canonical content ID and must use lowercase kebab-case: lowercase ASCII
  letters and numbers separated by single hyphens.
- Do not add a frontmatter `slug`.
- Changing a title does not change entry identity.
- Treat a folder-ID change as a deliberate future URL migration, not a routine rename.

## Shared Frontmatter

All collections use these fields.

### `title`

Required. It is trimmed, must contain 3–120 characters after trimming, and must remain on one line.

### `description`

Required. It is trimmed, must contain 20–280 characters after trimming, must remain on one line,
and cannot contain `<` or `>`.

### `publishedAt`

Optional only when `draft: true`; required when `draft` is false or omitted. Author it as a quoted
YAML string containing a complete ISO-8601 timestamp. It must use uppercase `T` between the
calendar date and clock time, include hours, minutes, and seconds, and end with either uppercase
`Z` or an explicit numeric `±HH:MM` offset. Fractional seconds are optional.

Synthetic Lahore example:

```yaml
publishedAt: '2026-08-10T09:00:00+05:00'
```

A future timestamp schedules publication. The schema converts a validated publication timestamp
to a JavaScript `Date` representing an absolute instant.

### `updatedAt`

Optional. It uses the same quoted timestamp format, requires `publishedAt`, and cannot precede
`publishedAt`.

### `draft`

A boolean that defaults to `false`. Publication filtering always excludes draft entries.

### `tags`

Defaults to `[]` and accepts at most 8 unique values. Each tag must already contain 2–32 characters
in lowercase kebab-case. Invalid values are rejected rather than normalized.

## Chronology Dates

Work and Research use `startedOn` and optional `completedOn` for subject chronology. Author these as
quoted, real Gregorian calendar dates in exact `YYYY-MM-DD` form. They remain strings and contain no
timezone or artificial clock time. After validation, this fixed-width representation is safely
lexicographically comparable in chronological order.

A publication timestamp identifies an absolute release instant. A chronology date records the
calendar day on which the project or research started or completed.

## Work Frontmatter

Work adds:

- `status`: required; one of `active`, `paused`, `completed`, `maintained`, or `archived`.
- `role`: required, trimmed, one line, and 2–80 characters after trimming.
- `startedOn`: required chronology date.
- `completedOn`: optional chronology date, but required for `completed` and `maintained`.
- `technologies`: defaults to `[]`, accepts at most 12 items, and trims each item to 2–40
  characters. Authored display case is preserved; duplicates are compared case-insensitively.

Whenever `completedOn` exists, it must be equal to or later than `startedOn`.

Phase 2 does not support these Work fields: `repositoryUrl`, `demoUrl`, `paperUrl`, `featured`, or
`slug`.

## Writing Frontmatter

Writing adds:

- `canonicalUrl`: optional; when present, it must be an absolute HTTP or HTTPS URL containing at
  most 2,048 characters.
- `heroImage`: optional and currently supported only by Writing. Its vendor-neutral public URL,
  descriptive alt text, and intrinsic pixel dimensions are authored together:

```yaml
heroImage:
  src: 'https://cdn.example.com/public/editorial-image.jpg'
  alt: 'Descriptive text explaining the editorial image'
  width: 1600
  height: 1000
```

The image URL must use public HTTP or HTTPS. `alt` is required, trimmed, single-line, and 3–300
characters. `width` and `height` are required positive integers representing the source file's
actual intrinsic pixels. The model contains no provider-specific field, `aspectRatio`, caption, or
credit. Writing feeds may crop the image for presentation, while the Writing detail page preserves
the authored source ratio.

Current media-authoring workflow:

1. Upload the image through an external media service.
2. Copy its public CDN URL.
3. Record the file's actual intrinsic width and height.
4. Author the `heroImage` frontmatter.
5. Build the static site and review both feed and detail output.

Shared `tags` serve as article topics.

Writing currently does not support `topics`, `series`, `readingTime`, `wordCount`, `featured`, or
`slug`.

## Research Frontmatter

Research adds:

- `status`: required; one of `exploration`, `active`, `completed`, `preprint`, `published`, or
  `archived`.
- `researchQuestion`: required, trimmed, one line, and 10–280 characters after trimming.
- `startedOn`: required chronology date.
- `completedOn`: optional chronology date, but required for `completed`, `preprint`, and
  `published`.
- `paperUrl`: optional unless status is `published`, when it is required. A preprint may provide
  it. When present, it must be an absolute HTTP or HTTPS URL containing at most 2,048 characters.

Whenever `completedOn` exists, it must be equal to or later than `startedOn`. `preprint` and
`published` are distinct statuses, and the schema does not infer peer review.

Research currently does not support `venue`, `codeUrl`, `doi`, `authors`, `datasets`,
`reproducibility`, `featured`, or `slug`.

## MDX Policy

The current policy permits ordinary static MDX prose, Markdown headings, lists, links, and normal
static authoring. The route template owns the page's only `<h1>`, so an authored MDX body must not
introduce another level-one heading. Begin body sections at `##` and descend semantically from
there.

Detail routes automatically build an on-page table of contents from Astro's heading metadata. Use
`##` for main body sections and `###` for nested subsections. `####` remains valid document
structure, but it is intentionally not included in the generated table of contents. Do not manually
write a duplicate table of contents. Astro generates heading IDs; do not add duplicate permalink
markup, visible anchor icons, or copy-link controls in authored MDX.

Use ordinary Markdown syntax for the current technical publishing layer:

- `##` for primary body sections, then `###` and `####` for nested sections.
- Backticks for `inline code`.
- Fenced code blocks with a language identifier after the opening backticks, such as ` ```ts ` or
  ` ```python `.
- Ordered and unordered lists for stepwise or grouped ideas.
- `>` for restrained blockquotes.
- `[descriptive link text](https://example.com)` for links.
- `---` for a horizontal rule when a section needs a structural break.
- Ordinary Markdown pipe-table syntax for technical tables:

```md
| Model   | Accuracy | Macro AUC |
| ------- | -------: | --------: |
| Agent A |     0.61 |      0.84 |
| Agent B |     0.68 |      0.87 |
```

Code syntax highlighting is generated at build time by Astro's Markdown and MDX pipeline. The
current code-block system does not add a browser syntax-highlighting runtime.

Wide tables scroll horizontally inside the technical content area rather than expanding the whole
document. Use tables for compact comparisons, measurements, or parameter summaries, not for page
layout.

### Figures

Use `Figure` when an image is part of the technical narrative and needs semantic caption or credit
support. A Figure is different from Writing `heroImage`: `heroImage` is optional frontmatter lead
media for Writing, while `Figure` is explicitly authored inside an MDX body.

From an entry at `src/content/<collection>/<id>/index.mdx`, import the component with:

```mdx
import Figure from '../../../components/publishing/Figure.astro';
```

Required Figure props are `src`, `alt`, `width`, and `height`. Optional props are `caption` and
`credit`.

```mdx
<Figure
  src="https://example.com/architecture.webp"
  alt="Architecture diagram showing the compiler pipeline from parser to virtual machine"
  width={1600}
  height={900}
  caption="The compilation pipeline from source text to bytecode."
  credit="Diagram by Ahmad Hassan"
/>
```

Author the actual intrinsic pixel `width` and `height`. Body figures lazy-load, preserve their
natural aspect ratio, and are never cropped by the component. Do not use Figure for decorative stock
imagery.

### Callouts

Use `Callout` sparingly for authored technical notes that are distinct from ordinary prose or
blockquotes.

From an entry at `src/content/<collection>/<id>/index.mdx`, import the component with:

```mdx
import Callout from '../../../components/publishing/Callout.astro';
```

Supported kinds are `note`, `important`, and `warning`. The default kind is `note`. If `title` is
omitted, the visible label is `Note`, `Important`, or `Warning`.

```mdx
<Callout>
  This implementation remains intentionally static and does not require a client runtime.
</Callout>

<Callout kind="important" title="Design constraint">
  The verifier runs before bytecode execution.
</Callout>

<Callout kind="warning">This result should not be interpreted as a clinical diagnosis.</Callout>
```

### Mathematics

Use `Math` for authored TeX expressions. Do not use `$...$` or `$$...$$` delimiter syntax; the
current system intentionally uses an explicit component so math behavior is visible in MDX.

From an entry at `src/content/<collection>/<id>/index.mdx`, import the component with:

```mdx
import Math from '../../../components/publishing/Math.astro';
```

Inline math flows with prose:

```mdx
The conditional probability is <Math tex={String.raw`p(y \mid x)`} />.
```

Use display math for longer expressions:

```mdx
<Math
  display
  tex={String.raw`
    \operatorname{Attention}(Q,K,V)
    =
    \operatorname{softmax}
    \left(
      \frac{QK^\top}{\sqrt{d_k}}
    \right)V
  `}
/>
```

KaTeX renders math at build time into static HTML and MathML. No browser math JavaScript is shipped.
Invalid TeX fails the build rather than publishing a broken equation. Display equations may scroll
horizontally inside the content area when the expression is wider than the viewport. Equation
numbering and cross-references are not implemented yet.

### Footnotes

Native Markdown footnotes are supported by the current Astro Markdown/MDX pipeline:

```md
A result may depend on evaluation assumptions.[^evaluation]

[^evaluation]: Evaluation protocol details should be reported alongside the headline metric.
```

Footnotes render as linked references and a semantic footnote section with backlinks. Keep footnote
text concise, and use ordinary Markdown links for source URLs.

### Citations and References

For source details that need context, use a footnote citation:

```md
The benchmark should be reported with its evaluation assumptions.[^source-one]

[^source-one]: Author, title, venue/year, and source link.
```

For research-heavy writing that benefits from a bibliography-like list, author an explicit
References section:

```md
## References

1. Author, [Source title](https://example.com/source), venue/year.
2. Research Group, [Dataset description](https://example.com/dataset), year.
```

Automatic BibTeX, CSL, DOI lookup, source metadata fetching, citation numbering, and author-year
formatting are intentionally not implemented yet.

### Related Content

Related content is generated automatically and statically. The current algorithm is deliberately
transparent:

1. Only entries from the same collection are eligible.
2. The current entry is excluded.
3. A candidate must share at least one exact authored tag.
4. Entries with more shared tags rank first.
5. Newer `publishedAt` breaks shared-tag ties.
6. The stable content ID breaks exact ties.
7. At most 3 related entries render.

Tags are semantic discovery metadata. Choose meaningful tags that describe the work, writing, or
research accurately. Do not add irrelevant tags merely to manipulate related-content ordering. If no
same-collection public entries share tags, no Related section appears.

Related-content ranking does not analyze body text, title similarity, AI embeddings, popularity,
clicks, user tracking, analytics, cookies, personalization, or external APIs. There is no
`relatedPosts` frontmatter field yet.

### Print / PDF Behavior

Long-form detail pages are designed to print or save as PDF through the browser's normal print
dialog. The printed document is a light-paper projection of the same semantic article, not a
separate print-only route or duplicated document.

Print output omits website navigation, the theme selector, the on-page table of contents, and
Related content because those are screen navigation and discovery surfaces. Article title,
description, metadata, canonical-source links, paper links, body content, figures, captions,
callouts, tables, code, static KaTeX math, footnotes, and authored References remain part of the
printed document.

Technical tables print as real tables rather than scrollbar containers, allowing browser print
engines to paginate rows and repeat table headers where supported. Code blocks use a simplified
paper-oriented treatment so syntax color is not required for meaning. Remote figures and authored
remote images must be available to the browser at print time; if the browser is offline and has not
cached the image, the printed image may be omitted by the browser.

Author long documents with print in mind:

- Avoid extremely wide code lines where practical.
- Break exceptionally long equations into multiple display expressions when the math allows it.
- Simplify very wide technical tables instead of relying on horizontal scrolling.
- Do not create manual print-only content, print buttons, PDF routes, or duplicate print sections.

Browser print engines differ, so page breaks and pagination are not guaranteed to be pixel-identical
across browsers. The current system does not generate a page-numbered table of contents, automatic
equation wrapping, automatic table restructuring, or PDF files.

Although `@astrojs/mdx` supports broader behavior, the current publishing pipeline does not establish
React components, hydration directives, arbitrary browser scripts, copy buttons, line numbers, code
titles, automatic citation processing, Mermaid, page-numbered print tables of contents, or custom
remark, rehype, or recma processors.

## Draft and Scheduling Policy

An unscheduled draft omits `publishedAt`:

```yaml
draft: true
```

A scheduled entry is non-draft content with a future timestamp:

```yaml
draft: false
publishedAt: '2026-08-10T09:00:00+05:00'
```

An entry is public only when all three conditions hold:

1. `draft === false`.
2. `publishedAt` exists.
3. `publishedAt` is equal to or earlier than the explicitly supplied current instant.

## Sorting

Future public collection queries use this deterministic default order:

1. `publishedAt` descending.
2. Content ID ascending when publication timestamps are equal.

`updatedAt`, `title`, `status`, `startedOn`, and `completedOn` do not affect default publication
order.

## Adding an Entry

1. Choose `work`, `writing`, or `research`.
2. Choose the permanent lowercase kebab-case ID.
3. Create `<id>/index.mdx` inside the chosen collection.
4. Add only fields approved for that collection.
5. Quote every chronology date and publication timestamp.
6. Run the validation commands below.
7. Review the build output.
8. Commit only after validation succeeds.

## Validation Commands

```sh
ASTRO_TELEMETRY_DISABLED=1 pnpm exec astro sync
pnpm check
pnpm test
pnpm build
```

While all three production collections intentionally contain no entries, Astro emits one known
no-match warning for each `*/index.mdx` loader. Do not add placeholder content merely to silence
these warnings.
