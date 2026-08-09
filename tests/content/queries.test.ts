import type { CollectionEntry } from 'astro:content';
import { beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';

const { getCollectionMock } = vi.hoisted(() => ({
  getCollectionMock: vi.fn(),
}));

vi.mock('astro:content', () => ({
  getCollection: getCollectionMock,
}));

import { getPublicResearch, getPublicWork, getPublicWriting } from '../../src/lib/content/queries';

const NOW = new Date('2026-08-10T00:00:00+05:00');

describe('public collection queries', () => {
  beforeEach(() => {
    getCollectionMock.mockReset();
    getCollectionMock.mockResolvedValue([]);
  });

  it.each([
    ['work', getPublicWork],
    ['writing', getPublicWriting],
    ['research', getPublicResearch],
  ] as const)('queries only the %s collection', async (collection, query) => {
    await query(NOW);

    expect(getCollectionMock).toHaveBeenCalledOnce();
    expect(getCollectionMock).toHaveBeenCalledWith(collection);
  });

  it('filters forbidden Work entries and sorts public entries deterministically', async () => {
    const older = createWorkEntry('older', new Date('2026-08-01T00:00:00+05:00'));
    const alpha = createWorkEntry('alpha', new Date('2026-08-09T00:00:00+05:00'));
    const beta = createWorkEntry('beta', new Date('2026-08-09T00:00:00+05:00'));
    const draft = createWorkEntry('draft', new Date('2026-08-08T00:00:00+05:00'), true);
    const scheduled = createWorkEntry('scheduled', new Date(NOW.getTime() + 1));
    const undated = createWorkEntry('undated');
    getCollectionMock.mockResolvedValue([older, beta, draft, scheduled, undated, alpha]);

    const result = await getPublicWork(NOW);

    expect(result.map((entry) => entry.id)).toEqual(['alpha', 'beta', 'older']);
    expectTypeOf(result[0]!.data.publishedAt).toEqualTypeOf<Date>();
  });

  it('returns a fresh empty array for an empty collection', async () => {
    const source: CollectionEntry<'writing'>[] = [];
    getCollectionMock.mockResolvedValue(source);

    const result = await getPublicWriting(NOW);

    expect(result).toEqual([]);
    expect(result).not.toBe(source);
  });

  it('uses the caller-supplied publication instant', async () => {
    const publicationInstant = new Date('2026-08-10T01:00:00+05:00');
    getCollectionMock.mockResolvedValue([createWorkEntry('boundary', publicationInstant)]);

    expect(await getPublicWork(new Date(publicationInstant.getTime() - 1))).toEqual([]);
    expect((await getPublicWork(publicationInstant)).map((entry) => entry.id)).toEqual([
      'boundary',
    ]);
  });

  it('propagates collection-loading errors', async () => {
    getCollectionMock.mockRejectedValue(new Error('Synthetic collection failure.'));

    await expect(getPublicResearch(NOW)).rejects.toThrow('Synthetic collection failure.');
  });

  it('propagates invalid current-instant errors from the publication policy', async () => {
    getCollectionMock.mockResolvedValue([createWorkEntry('entry', NOW)]);

    await expect(getPublicWork(new Date(Number.NaN))).rejects.toThrow(
      'Invalid current publication instant: "now" must be a valid Date.',
    );
  });
});

function createWorkEntry(id: string, publishedAt?: Date, draft = false): CollectionEntry<'work'> {
  return {
    id,
    collection: 'work',
    data: {
      title: 'Synthetic Work Entry',
      description: 'Synthetic description used only by the unit test suite.',
      publishedAt,
      draft,
      tags: [],
      status: 'active',
      role: 'Engineer',
      startedOn: '2026-01-01',
      technologies: [],
    },
  };
}
