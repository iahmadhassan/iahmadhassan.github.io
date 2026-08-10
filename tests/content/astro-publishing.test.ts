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
