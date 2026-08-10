import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const REPOSITORY_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const FIXTURE_ROOT = resolve(REPOSITORY_ROOT, 'tests/fixtures/astro-publishing');
const FIXTURE_DIST = resolve(FIXTURE_ROOT, 'dist');
const PRODUCTION_DIST = resolve(REPOSITORY_ROOT, 'dist');
const PRODUCTION_ASTRO_CONFIG = resolve(REPOSITORY_ROOT, 'astro.config.mjs');
const CONTENT_STYLESHEET = resolve(REPOSITORY_ROOT, 'src/styles/content.css');
const FIXTURE_ID = 'synthetic-publishing-proof';
const BODY_MARKER = 'SYNTHETIC_PUBLISHING_BODY_MARKER';
const ASTRO_PUBLISHING_BUILD_TEST_TIMEOUT_MS = 30_000;

describe('real Astro technical publishing fixture', () => {
  it(
    'builds technical MDX prose and code through Astro Shiki without leaking into production',
    () => {
      const productionDistBefore = snapshotDirectory(PRODUCTION_DIST);
      const startedAt = performance.now();
      const result = spawnSync('pnpm', ['exec', 'astro', 'build', '--root', FIXTURE_ROOT], {
        cwd: REPOSITORY_ROOT,
        encoding: 'utf8',
        env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
        shell: false,
        timeout: ASTRO_PUBLISHING_BUILD_TEST_TIMEOUT_MS,
      });
      const durationMs = performance.now() - startedAt;

      if (result.error) {
        throw result.error;
      }

      if (result.status === null) {
        throw new Error(
          [
            'Astro publishing fixture build terminated without an exit status.',
            `Signal: ${result.signal ?? 'none'}`,
            `stdout:\n${result.stdout || '(empty)'}`,
            `stderr:\n${result.stderr || '(empty)'}`,
          ].join('\n'),
        );
      }

      const output = `${result.stdout}\n${result.stderr}`;

      expect(result.status, output).toBe(0);
      expect(durationMs).toBeLessThanOrEqual(ASTRO_PUBLISHING_BUILD_TEST_TIMEOUT_MS);

      const artifact = resolve(FIXTURE_DIST, 'work', FIXTURE_ID, 'index.html');

      expect(existsSync(artifact)).toBe(true);

      const html = readFileSync(artifact, 'utf8');

      expect(html).toContain(BODY_MARKER);
      expect(html).toMatch(/<h2 id="technical-prose-section">Technical prose section<\/h2>/);
      expect(html).toMatch(/<h3 id="nested-technical-section">Nested technical section<\/h3>/);
      expect(html).toMatch(/<p>[\s\S]*<strong>strong emphasis<\/strong>[\s\S]*<\/p>/);
      expect(html).toMatch(/<em>regular emphasis<\/em>/);
      expect(html).toMatch(/<code>inline code<\/code>/);
      expect(html).toMatch(/<ul>[\s\S]*<li>[\s\S]*<\/li>[\s\S]*<\/ul>/);
      expect(html).toMatch(/<ol>[\s\S]*<li>[\s\S]*<\/li>[\s\S]*<\/ol>/);
      expect(html).toMatch(/<blockquote>[\s\S]*<p>[\s\S]*<\/p>[\s\S]*<\/blockquote>/);
      expect(html).toMatch(/<hr\s*\/?>/);
      expect(html).toMatch(/<a href="https:\/\/example\.com\/synthetic-publishing-proof">/);
      expect(html).toContain('class="astro-code');
      expect(html).toContain('astro-code-themes github-light github-dark');
      expect(html).toContain('--shiki-dark');
      expect(html).toMatch(/type[\s\S]*SyntheticResult/);
      expect(html).toContain('prove_publishing_layer');
      expect(html).toContain('deliberately long synthetic code line');
      expect(html).toMatch(/<table>[\s\S]*<thead>[\s\S]*<tbody>[\s\S]*<\/table>/);
      expect(html).toMatch(/<th style="text-align:right">Accuracy<\/th>/);
      expect(html).toMatch(/<td style="text-align:right">0\.87<\/td>/);
      expect(html).toContain('Balanced Accuracy');
      expect(html).toContain('Synthetic comparison row');
      expect(html).toContain('Synthetic regression audit');
      expect(html).toContain('plain image in long-form technical prose');
      expect(html).toContain('plain-markdown-technical-image.png');
      expect(html).toContain('<figure');
      expect(html).toMatch(/<img[^>]*src="https:\/\/example\.com\/technical-figure\.png"[^>]*>/);
      expect(html).toContain('alt="Architecture diagram showing a synthetic technical pipeline"');
      expect(html).toContain('width="1600"');
      expect(html).toContain('height="900"');
      expect(html).toContain('loading="lazy"');
      expect(html).toContain('decoding="async"');
      expect(html).toMatch(
        /<figcaption[^>]*>[\s\S]*The synthetic pipeline from input document to rendered technical publication\.[\s\S]*Diagram by a synthetic fixture[\s\S]*<\/figcaption>/,
      );
      expect(html).toMatch(
        /<img[^>]*src="https:\/\/example\.com\/technical-figure-without-caption\.png"[^>]*>/,
      );
      expect(html).toContain('alt="Synthetic interface screenshot without caption or credit"');
      expect(html).toContain('width="1200"');
      expect(html).toContain('height="800"');
      const figureWithoutCaption = html.slice(
        html.indexOf('technical-figure-without-caption.png'),
        html.indexOf('This implementation remains intentionally static'),
      );
      expect(figureWithoutCaption).not.toContain('<figcaption>');
      expect(html).toMatch(
        /<aside[^>]*data-kind="note"[^>]*>[\s\S]*<p[^>]*>Note<\/p>[\s\S]*This implementation remains intentionally static[\s\S]*<\/aside>/,
      );
      expect(html).toMatch(
        /<aside[^>]*data-kind="important"[^>]*>[\s\S]*<p[^>]*>Design constraint<\/p>[\s\S]*The verifier runs before synthetic publication output is inspected\.[\s\S]*<\/aside>/,
      );
      expect(html).toMatch(
        /<aside[^>]*data-kind="warning"[^>]*>[\s\S]*<p[^>]*>Warning<\/p>[\s\S]*This synthetic result should not be interpreted as a real project claim\.[\s\S]*<\/aside>/,
      );
      expect(html).not.toContain('role="alert"');
      expect(html).toContain('content-math content-math--inline');
      expect(html).toContain('content-math content-math--display');
      expect(html).toContain('class="katex');
      expect(html).toContain('<math xmlns="http://www.w3.org/1998/Math/MathML"');
      expect(html).toContain('annotation encoding="application/x-tex"');
      expect(html).toContain(String.raw`p(y \mid x)`);
      expect(html).toContain(String.raw`\operatorname{Attention}(Q,K,V)`);
      expect(html).toContain('data-footnote-ref="true"');
      expect(html).toContain('aria-describedby="footnote-label"');
      expect(html).toContain('<section data-footnotes="true" class="footnotes">');
      expect(html).toContain('<h2 class="sr-only" id="footnote-label">Footnotes</h2>');
      expect(html).toContain('id="user-content-fn-evaluation"');
      expect(html).toContain('Evaluation protocol details should be reported');
      expect(html).toContain('data-footnote-backref');
      expect(html).toContain('aria-label="Back to reference 1"');
      expect(html).toMatch(
        /<h2 id="references">References<\/h2>[\s\S]*<ol>[\s\S]*Static Mathematical Rendering[\s\S]*Footnote and Reference Authoring[\s\S]*<\/ol>/,
      );
      expect(html).toMatch(/<nav[^>]*aria-label="On this page"[^>]*>/);
      expect(html).toContain('On this page');
      expect(html).toContain('href="#architecture"');
      expect(html).toContain('href="#parsing"');
      expect(html).toContain('href="#execution"');
      expect(html).toContain('href="#evaluation"');
      expect(html).toContain('href="#constraints"');
      expect(html).toContain('href="#references"');
      expect(html).toContain('id="architecture"');
      expect(html).toContain('id="parsing"');
      expect(html).toContain('id="execution"');
      expect(html).toContain('id="evaluation"');
      expect(html).toContain('id="constraints"');
      expect(html).toContain('<h4 id="deep-implementation-note">Deep implementation note</h4>');
      expect(html).not.toContain('href="#deep-implementation-note"');
      expect(html).not.toContain('href="#footnote-label"');
      expect(html).toMatch(/href="#architecture"[\s\S]*href="#parsing"[\s\S]*href="#execution"/);
      expect(html).toMatch(
        /<section[^>]*aria-labelledby="related-content-heading"[^>]*>[\s\S]*<h2[^>]*>Related work<\/h2>[\s\S]*href="\/work\/synthetic-related-proof"[\s\S]*Synthetic Related Proof[\s\S]*Synthetic related-content item used only by the publishing fixture\.[\s\S]*<\/section>/,
      );
      expect(html).toContain('href="https://example.com/static-math"');
      expect(html).toContain('href="https://example.com/footnotes"');
      expect(html).not.toMatch(/katex.*\.js/i);
      expect(html).not.toMatch(/mathjax/i);
      const fixtureOutput = readDirectoryText(FIXTURE_DIST);
      expect(fixtureOutput).toContain('@media print');
      expect(fixtureOutput).toContain('.table-of-contents');
      expect(fixtureOutput).toContain('.related-content');
      expect(fixtureOutput).toContain('table-header-group');
      expect(snapshotDirectory(PRODUCTION_DIST)).toEqual(productionDistBefore);
      expect(readDirectoryText(PRODUCTION_DIST)).not.toContain(FIXTURE_ID);
      expect(readDirectoryText(PRODUCTION_DIST)).not.toContain(BODY_MARKER);
    },
    ASTRO_PUBLISHING_BUILD_TEST_TIMEOUT_MS,
  );

  it('configures dual Shiki themes and CSS-only theme activation for content code', () => {
    const astroConfig = readFileSync(PRODUCTION_ASTRO_CONFIG, 'utf8');
    const contentCss = readFileSync(CONTENT_STYLESHEET, 'utf8');

    expect(astroConfig).toContain("light: 'github-light'");
    expect(astroConfig).toContain("dark: 'github-dark'");
    expect(contentCss).toContain('.content-flow .astro-code');
    expect(contentCss).toContain('color: var(--shiki-dark)');
    expect(contentCss).toContain(":root[data-theme='dark']");
    expect(contentCss).toContain(':root:not([data-theme])');
    expect(contentCss).toContain('@media (prefers-color-scheme: dark)');
    expect(contentCss).toContain('.content-flow table');
    expect(contentCss).toContain('overflow-x: auto');
    expect(contentCss).toContain('.content-flow .content-math--display');
    expect(contentCss).toContain('.content-flow [data-footnotes]');
    expect(contentCss).toContain('.content-flow [data-footnotes] .sr-only');
    expect(contentCss).toContain('scroll-margin-block-start');
  });
});

function listFiles(root: string): string[] {
  if (!existsSync(root)) {
    return [];
  }

  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(root, entry.name);

    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

function snapshotDirectory(root: string): Record<string, string> {
  return Object.fromEntries(
    listFiles(root).map((file) => [
      relative(root, file),
      createHash('sha256').update(readFileSync(file)).digest('hex'),
    ]),
  );
}

function readDirectoryText(root: string): string {
  return listFiles(root)
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n');
}
