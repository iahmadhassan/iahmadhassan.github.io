import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const REPOSITORY_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const FIXTURE_ROOT = resolve(REPOSITORY_ROOT, 'tests/fixtures/astro-content');
const PRODUCTION_CONTENT_ROOT = resolve(REPOSITORY_ROOT, 'src/content');
const ASTRO_SYNC_TEST_TIMEOUT_MS = 15_000;
const FIXTURES = {
  valid: 'synthetic-valid',
  'invalid-slug': 'synthetic-invalid-slug',
  'invalid-date': 'synthetic-invalid-date',
} as const;

type FixtureName = keyof typeof FIXTURES;

function runAstroSync(fixture: FixtureName) {
  const root = resolve(FIXTURE_ROOT, fixture);
  const result = spawnSync('pnpm', ['exec', 'astro', 'sync', '--root', root], {
    cwd: REPOSITORY_ROOT,
    encoding: 'utf8',
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status === null) {
    throw new Error(
      [
        `Astro sync for fixture "${fixture}" terminated without an exit status.`,
        `Signal: ${result.signal ?? 'none'}`,
        `stdout:\n${result.stdout || '(empty)'}`,
        `stderr:\n${result.stderr || '(empty)'}`,
      ].join('\n'),
    );
  }

  return {
    status: result.status,
    output: `${result.stdout}\n${result.stderr}`,
  };
}

describe('real Astro MDX content fixtures', () => {
  it(
    'syncs valid quoted Work frontmatter through the production schema and ID helper',
    () => {
      const result = runAstroSync('valid');

      expect(result.status, result.output).toBe(0);
    },
    ASTRO_SYNC_TEST_TIMEOUT_MS,
  );

  it(
    'rejects slug through the production strict Work schema',
    () => {
      const result = runAstroSync('invalid-slug');

      expect(result.status, result.output).not.toBe(0);
      expect(result.output).toMatch(/Unrecognized key:\s*["']slug["']/i);
    },
    ASTRO_SYNC_TEST_TIMEOUT_MS,
  );

  it(
    'rejects an Astro-parsed unquoted timestamp as non-string schema input',
    () => {
      const result = runAstroSync('invalid-date');

      expect(result.status, result.output).not.toBe(0);
      expect(result.output).toMatch(/publishedAt|expected string|invalid input/i);
    },
    ASTRO_SYNC_TEST_TIMEOUT_MS,
  );
});

describe('fixture isolation', () => {
  it.each(Object.keys(FIXTURES) as FixtureName[])(
    '%s remains outside production content',
    (fixture) => {
      const root = resolve(FIXTURE_ROOT, fixture);
      const relativeToProduction = relative(PRODUCTION_CONTENT_ROOT, root);

      expect(relativeToProduction === '..' || relativeToProduction.startsWith(`..${sep}`)).toBe(
        true,
      );
      expect(existsSync(resolve(root, 'src/pages'))).toBe(false);
    },
  );

  it('keeps fixture imports and identifiers out of production collections', () => {
    const productionConfig = readFileSync(
      resolve(REPOSITORY_ROOT, 'src/content.config.ts'),
      'utf8',
    );

    expect(productionConfig).not.toContain('tests/fixtures');
    expect(productionConfig).not.toContain('synthetic-');

    for (const id of Object.values(FIXTURES)) {
      expect(existsSync(resolve(PRODUCTION_CONTENT_ROOT, 'work', id))).toBe(false);
    }
  });
});
