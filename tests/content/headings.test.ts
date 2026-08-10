import { describe, expect, it } from 'vitest';

import {
  buildTableOfContents,
  countTocHeadings,
  type AstroHeading,
} from '../../src/lib/content/headings';

describe('table of contents heading normalization', () => {
  it('returns an empty TOC for empty input', () => {
    expect(buildTableOfContents([])).toEqual([]);
  });

  it('keeps one h2 as data while rendering threshold can suppress it', () => {
    const toc = buildTableOfContents([heading(2, 'overview', 'Overview')]);

    expect(toc).toEqual([{ text: 'Overview', slug: 'overview', children: [] }]);
    expect(countTocHeadings(toc)).toBe(1);
  });

  it('preserves two h2 headings as top-level items', () => {
    expect(
      buildTableOfContents([
        heading(2, 'architecture', 'Architecture'),
        heading(2, 'evaluation', 'Evaluation'),
      ]),
    ).toEqual([
      { text: 'Architecture', slug: 'architecture', children: [] },
      { text: 'Evaluation', slug: 'evaluation', children: [] },
    ]);
  });

  it('nests h3 headings beneath the nearest preceding h2', () => {
    expect(
      buildTableOfContents([
        heading(2, 'architecture', 'Architecture'),
        heading(3, 'parsing', 'Parsing'),
      ]),
    ).toEqual([
      {
        text: 'Architecture',
        slug: 'architecture',
        children: [{ text: 'Parsing', slug: 'parsing' }],
      },
    ]);
  });

  it('preserves multiple h3 heading order', () => {
    const toc = buildTableOfContents([
      heading(2, 'architecture', 'Architecture'),
      heading(3, 'parsing', 'Parsing'),
      heading(3, 'execution', 'Execution'),
    ]);

    expect(toc[0]?.children).toEqual([
      { text: 'Parsing', slug: 'parsing' },
      { text: 'Execution', slug: 'execution' },
    ]);
  });

  it('groups h2 and h3 headings by source order', () => {
    expect(
      buildTableOfContents([
        heading(2, 'architecture', 'Architecture'),
        heading(3, 'parsing', 'Parsing'),
        heading(2, 'evaluation', 'Evaluation'),
        heading(3, 'constraints', 'Constraints'),
      ]),
    ).toEqual([
      {
        text: 'Architecture',
        slug: 'architecture',
        children: [{ text: 'Parsing', slug: 'parsing' }],
      },
      {
        text: 'Evaluation',
        slug: 'evaluation',
        children: [{ text: 'Constraints', slug: 'constraints' }],
      },
    ]);
  });

  it('ignores h1 and h4 through h6 headings', () => {
    expect(
      buildTableOfContents([
        heading(1, 'title', 'Title'),
        heading(2, 'architecture', 'Architecture'),
        heading(4, 'deep-note', 'Deep note'),
        heading(5, 'deeper-note', 'Deeper note'),
        heading(6, 'deepest-note', 'Deepest note'),
      ]),
    ).toEqual([{ text: 'Architecture', slug: 'architecture', children: [] }]);
  });

  it('ignores Astro generated native footnote heading while keeping authored references', () => {
    expect(
      buildTableOfContents([
        heading(2, 'references', 'References'),
        heading(2, 'footnote-label', 'Footnotes'),
      ]),
    ).toEqual([{ text: 'References', slug: 'references', children: [] }]);
  });

  it('promotes an orphan h3 into a deterministic top-level fallback', () => {
    expect(buildTableOfContents([heading(3, 'orphan', 'Orphan')])).toEqual([
      { text: 'Orphan', slug: 'orphan', children: [] },
    ]);
  });

  it('preserves exact Astro slug and heading text', () => {
    expect(buildTableOfContents([heading(2, 'exact-astro-slug', 'Exact: Astro Text!')])).toEqual([
      { text: 'Exact: Astro Text!', slug: 'exact-astro-slug', children: [] },
    ]);
  });
});

function heading(depth: number, slug: string, text: string): AstroHeading {
  return { depth, slug, text };
}
