import { describe, expect, it } from 'vitest';

import { createContentId } from '../../src/lib/content/ids';

describe('createContentId', () => {
  it.each([
    ['aether/index.mdx', 'aether'],
    ['argus-vision/index.mdx', 'argus-vision'],
    ['sentinel-guardian\\index.mdx', 'sentinel-guardian'],
  ])('creates a stable ID from %s', (entry, expected) => {
    expect(createContentId(entry)).toBe(expected);
  });

  it.each([
    '',
    'index.mdx',
    'aether.mdx',
    'aether/index.md',
    'aether/readme.mdx',
    'nested/aether/index.mdx',
    '../aether/index.mdx',
    '/aether/index.mdx',
    'C:\\content\\aether\\index.mdx',
    'C:/content/aether/index.mdx',
    '\\\\server\\share\\aether\\index.mdx',
    'aether/index.mdx?draft=true',
    'aether/index.mdx#section',
    'aether\u0007/index.mdx',
    'Aether/index.mdx',
    'argus_vision/index.mdx',
    'argus vision/index.mdx',
    'aether!/index.mdx',
    'aether%2Fextra/index.mdx',
    'aether%2fextra/index.mdx',
    'aether%5Cextra/index.mdx',
    'aether%5cextra/index.mdx',
    'aether//index.mdx',
    './aether/index.mdx',
    'aether/./index.mdx',
    'aether/../index.mdx',
  ])('rejects the unsupported path %j', (entry) => {
    expect(() => createContentId(entry)).toThrow();
  });
});
