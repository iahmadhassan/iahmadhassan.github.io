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

Use ordinary Markdown syntax for the current technical publishing layer:

- `##` for primary body sections, then `###` and `####` for nested sections.
- Backticks for `inline code`.
- Fenced code blocks with a language identifier after the opening backticks, such as ` ```ts ` or
  ` ```python `.
- Ordered and unordered lists for stepwise or grouped ideas.
- `>` for restrained blockquotes.
- `[descriptive link text](https://example.com)` for links.
- `---` for a horizontal rule when a section needs a structural break.

Code syntax highlighting is generated at build time by Astro's Markdown and MDX pipeline. The
current code-block system does not add a browser syntax-highlighting runtime.

Although `@astrojs/mdx` supports broader behavior, the current publishing pipeline does not establish
custom MDX components, React components, hydration directives, arbitrary browser scripts, copy
buttons, line numbers, code titles, callouts, figures, math, citations, Mermaid, a table of
contents, or custom remark, rehype, or recma processors.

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
