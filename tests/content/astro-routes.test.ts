import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const REPOSITORY_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const FIXTURE_ROOT = resolve(REPOSITORY_ROOT, 'tests/fixtures/astro-routes');
const FIXTURE_DIST = resolve(FIXTURE_ROOT, 'dist');
const PRODUCTION_DIST = resolve(REPOSITORY_ROOT, 'dist');
const FIXTURE_ID = 'synthetic-route-proof';
const BODY_MARKER = 'SYNTHETIC_ASTRO_ROUTE_BODY_MARKER';
const ASTRO_ROUTE_BUILD_TEST_TIMEOUT_MS = 30_000;

describe('real Astro dynamic MDX route fixture', () => {
  it(
    'builds a public ID route with the production schema, query policy, static paths, and renderer',
    () => {
      const productionDistBefore = snapshotDirectory(PRODUCTION_DIST);
      const startedAt = performance.now();
      const result = spawnSync('pnpm', ['exec', 'astro', 'build', '--root', FIXTURE_ROOT], {
        cwd: REPOSITORY_ROOT,
        encoding: 'utf8',
        env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
        shell: false,
        timeout: ASTRO_ROUTE_BUILD_TEST_TIMEOUT_MS,
      });
      const durationMs = performance.now() - startedAt;

      if (result.error) {
        throw result.error;
      }

      if (result.status === null) {
        throw new Error(
          [
            'Astro route fixture build terminated without an exit status.',
            `Signal: ${result.signal ?? 'none'}`,
            `stdout:\n${result.stdout || '(empty)'}`,
            `stderr:\n${result.stderr || '(empty)'}`,
          ].join('\n'),
        );
      }

      const output = `${result.stdout}\n${result.stderr}`;

      expect(result.status, output).toBe(0);
      expect(durationMs).toBeLessThanOrEqual(ASTRO_ROUTE_BUILD_TEST_TIMEOUT_MS);

      const routeArtifacts = listFiles(FIXTURE_DIST).filter((file) => {
        const relativePath = relative(FIXTURE_DIST, file);

        return relativePath.includes(FIXTURE_ID) && relativePath.endsWith('.html');
      });

      expect(routeArtifacts).toHaveLength(1);

      const artifact = routeArtifacts[0]!;
      const html = readFileSync(artifact, 'utf8');

      expect(relative(FIXTURE_DIST, artifact)).toContain(FIXTURE_ID);
      expect(html).toContain(BODY_MARKER);
      expect(html).toMatch(/<h2[^>]*>Synthetic route body<\/h2>/);
      expect(html).toMatch(/<p[^>]*>[^<]*SYNTHETIC_ASTRO_ROUTE_BODY_MARKER[^<]*<\/p>/);
      expect(snapshotDirectory(PRODUCTION_DIST)).toEqual(productionDistBefore);
      expect(readDirectoryText(PRODUCTION_DIST)).not.toContain(FIXTURE_ID);
      expect(readDirectoryText(PRODUCTION_DIST)).not.toContain(BODY_MARKER);
    },
    ASTRO_ROUTE_BUILD_TEST_TIMEOUT_MS,
  );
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
