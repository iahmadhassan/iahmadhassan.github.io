import { existsSync, readdirSync, statSync } from 'node:fs';
import { extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { createContentId } from '../../src/lib/content/ids';

const REPOSITORY_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const EXPECTED_LAYOUT = '<lowercase-kebab-id>/index.mdx';
const COLLECTIONS = ['work', 'writing', 'research'] as const;

type CollectionName = (typeof COLLECTIONS)[number];

type ValidatedSource = {
  id: string;
  path: string;
};

function validateCollectionSources(
  collection: CollectionName,
  sourcePaths: readonly string[],
): ValidatedSource[] {
  const validatedSources: ValidatedSource[] = [];
  const sourcesById = new Map<string, string>();

  for (const sourcePath of sourcePaths) {
    const entryPath = sourcePath.replaceAll('\\', '/');

    if (!isMarkdownFamilySource(entryPath)) {
      continue;
    }

    if (extname(entryPath) !== '.mdx') {
      throw unsupportedSourceError(collection, sourcePath);
    }

    let id: string;

    try {
      id = createContentId(entryPath);
    } catch (error) {
      const productionError = error instanceof Error ? error.message : String(error);
      throw new Error(
        `${unsupportedSourceError(collection, sourcePath).message}\nProduction ID validation: ${productionError}`,
      );
    }

    const existingPath = sourcesById.get(id);

    if (existingPath !== undefined) {
      throw new Error(
        `Duplicate content ID "${id}" in collection "${collection}" from "${existingPath}" and "${sourcePath}".`,
      );
    }

    sourcesById.set(id, sourcePath);
    validatedSources.push({ id, path: sourcePath });
  }

  return validatedSources;
}

function readProductionSourcePaths(collection: CollectionName): string[] {
  const root = resolve(REPOSITORY_ROOT, 'src/content', collection);

  if (!existsSync(root) || !statSync(root).isDirectory()) {
    throw new Error(`Required production content root "src/content/${collection}" is missing.`);
  }

  return walkFiles(root)
    .map((filePath) => relative(root, filePath).replaceAll('\\', '/'))
    .sort();
}

function walkFiles(directory: string): string[] {
  const files: string[] = [];

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const entryPath = resolve(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...walkFiles(entryPath));
    } else if (entry.isFile()) {
      files.push(entryPath);
    }
  }

  return files;
}

function isMarkdownFamilySource(sourcePath: string): boolean {
  const extension = extname(sourcePath).toLowerCase();
  return extension === '.md' || extension === '.mdx';
}

function unsupportedSourceError(collection: CollectionName, sourcePath: string): Error {
  return new Error(
    `Unsupported content source in "${collection}": "${sourcePath}". Expected "${EXPECTED_LAYOUT}".`,
  );
}

describe('production content source layout', () => {
  it.each(COLLECTIONS)('validates the existing %s root and confirms it is empty', (collection) => {
    const sourcePaths = readProductionSourcePaths(collection);

    expect(sourcePaths.filter(isMarkdownFamilySource)).toEqual([]);
    expect(validateCollectionSources(collection, sourcePaths)).toEqual([]);
  });
});

describe('source-layout rules', () => {
  it.each(['aether/index.mdx', 'argus-vision/index.mdx', 'sentinel-guardian/index.mdx'])(
    'accepts %s',
    (sourcePath) => {
      expect(validateCollectionSources('work', [sourcePath])).toEqual([
        { id: sourcePath.slice(0, sourcePath.indexOf('/')), path: sourcePath },
      ]);
    },
  );

  it.each([
    'aether.mdx',
    'index.mdx',
    'aether/readme.mdx',
    'aether/index.md',
    'category/aether/index.mdx',
    'Aether/index.mdx',
    'argus_vision/index.mdx',
    'aether notes/index.mdx',
    'aether/extra/index.mdx',
    'aether/index.MDX',
  ])('rejects %s with an actionable layout diagnostic', (sourcePath) => {
    expect(() => validateCollectionSources('work', [sourcePath])).toThrow(
      `Unsupported content source in "work": "${sourcePath}". Expected "${EXPECTED_LAYOUT}".`,
    );
  });

  it('ignores .gitkeep and unrelated non-Markdown files', () => {
    expect(
      validateCollectionSources('work', [
        '.gitkeep',
        'aether/architecture.svg',
        'aether/screenshot.webp',
      ]),
    ).toEqual([]);
  });

  it('accepts an empty collection root', () => {
    expect(validateCollectionSources('work', [])).toEqual([]);
  });

  it('rejects duplicate generated IDs within one collection', () => {
    expect(() =>
      validateCollectionSources('work', ['aether/index.mdx', 'aether\\index.mdx']),
    ).toThrow(
      'Duplicate content ID "aether" in collection "work" from "aether/index.mdx" and "aether\\index.mdx".',
    );
  });

  it('allows the same generated ID in different collections', () => {
    expect(validateCollectionSources('work', ['aether/index.mdx'])).toEqual([
      { id: 'aether', path: 'aether/index.mdx' },
    ]);
    expect(validateCollectionSources('writing', ['aether/index.mdx'])).toEqual([
      { id: 'aether', path: 'aether/index.mdx' },
    ]);
  });
});
