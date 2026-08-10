import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const REPOSITORY_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const PRINT_STYLESHEET = resolve(REPOSITORY_ROOT, 'src/styles/print.css');
const GLOBAL_STYLESHEET = resolve(REPOSITORY_ROOT, 'src/styles/global.css');
const CONTENT_LAYOUT = resolve(REPOSITORY_ROOT, 'src/layouts/ContentLayout.astro');
const PUBLISHING_FIXTURE_ROUTE = resolve(
  REPOSITORY_ROOT,
  'tests/fixtures/astro-publishing/src/pages/work/[id].astro',
);
const PUBLISHING_FIXTURE_MDX = resolve(
  REPOSITORY_ROOT,
  'tests/fixtures/astro-publishing/src/content/work/synthetic-publishing-proof/index.mdx',
);

describe('print publishing contract', () => {
  it('extends the existing print stylesheet loaded by the application', () => {
    expect(existsSync(PRINT_STYLESHEET)).toBe(true);

    const globalCss = readFileSync(GLOBAL_STYLESHEET, 'utf8');
    const printCss = readFileSync(PRINT_STYLESHEET, 'utf8');
    const fixtureRoute = readFileSync(PUBLISHING_FIXTURE_ROUTE, 'utf8');

    expect(globalCss).toContain("@import './print.css'");
    expect(fixtureRoute).toContain('src/styles/print.css');
    expect(printCss).toContain('@media print');
    expect(printCss).toContain('@page');
    expect(printCss).toContain('margin: 16mm 18mm');
    expect(printCss).not.toMatch(/@page\s*{[^}]*\b(?:A4|Letter)\b/i);
  });

  it('keeps print behavior CSS-only and does not append every external URL', () => {
    const printCss = readFileSync(PRINT_STYLESHEET, 'utf8');

    expect(printCss).not.toMatch(/content:\s*['"]\s*\(\s*['"]?\s*attr\(href\)/);
    expect(printCss).not.toMatch(
      /beforeprint|afterprint|window\.print|matchMedia\(['"]print['"]\)/,
    );
  });

  it('hides website navigation controls, TOC, and related content in print', () => {
    const printCss = readFileSync(PRINT_STYLESHEET, 'utf8');

    expect(printCss).toContain("nav[aria-label='Primary']");
    expect(printCss).toContain('[data-theme-control]');
    expect(printCss).toContain('.table-of-contents');
    expect(printCss).toContain('.related-content');
    expect(printCss).toMatch(
      /\.table-of-contents,\s*\.related-content\s*{[^}]*display:\s*none !important/s,
    );
  });

  it('normalizes dark screen theme to light paper-oriented print variables', () => {
    const printCss = readFileSync(PRINT_STYLESHEET, 'utf8');

    expect(printCss).toContain(":root[data-theme='dark']");
    expect(printCss).toContain('--sys-canvas: var(--sys-print-canvas)');
    expect(printCss).toContain('--sys-text: var(--sys-print-text)');
    expect(printCss).toContain('color-scheme: light');
  });

  it('defines print behavior for long technical publishing elements', () => {
    const printCss = readFileSync(PRINT_STYLESHEET, 'utf8');
    const contentLayout = readFileSync(CONTENT_LAYOUT, 'utf8');

    expect(contentLayout).toContain('publication-frame');
    expect(printCss).toContain('.publication-frame');
    expect(printCss).toContain('break-after: avoid-page');
    expect(printCss).toContain('orphans: 3');
    expect(printCss).toContain('widows: 3');
    expect(printCss).toContain('white-space: pre-wrap');
    expect(printCss).toContain('overflow-wrap: anywhere');
    expect(printCss).toContain('display: table-header-group');
    expect(printCss).toContain('break-inside: avoid-page');
    expect(printCss).toContain('[data-footnote-backref]');
  });

  it('keeps the publishing fixture broad enough for print-contract coverage', () => {
    const fixtureMdx = readFileSync(PUBLISHING_FIXTURE_MDX, 'utf8');

    expect(fixtureMdx).toContain('## Architecture');
    expect(fixtureMdx).toContain('### Parsing');
    expect(fixtureMdx).toContain('#### Deep implementation note');
    expect(fixtureMdx).toContain(
      'This synthetic long-form section adds enough ordinary paragraph rhythm',
    );
    expect(fixtureMdx).toContain('| Stage');
    expect(fixtureMdx).toContain('Synthetic markdown diagram showing a plain image');
    expect(fixtureMdx).toContain('<Callout');
    expect(fixtureMdx).toContain('<Figure');
    expect(fixtureMdx).toContain('```ts');
    expect(fixtureMdx).toContain('```python');
    expect(fixtureMdx).toContain('```js');
    expect(fixtureMdx).toContain('deliberately long synthetic code line');
    expect(fixtureMdx).toContain('<Math');
    expect(fixtureMdx).toContain('## References');
    expect(fixtureMdx).toContain('[^evaluation]');
  });
});
