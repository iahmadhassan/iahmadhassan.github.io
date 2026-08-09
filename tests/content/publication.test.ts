import { describe, expect, expectTypeOf, it } from 'vitest';

import {
  filterPublicEntries,
  isPublicEntry,
  sortPublishedEntries,
  type PublicationEntry,
} from '../../src/lib/content/publication';

const NOW = new Date('2026-08-05T04:00:00.000Z');

type SyntheticEntry = PublicationEntry<{
  draft: boolean;
  publishedAt?: Date;
  marker: string;
}>;

type PublishedSyntheticEntry = PublicationEntry<{
  draft: boolean;
  publishedAt: Date;
  marker: string;
}>;

function createEntry(
  id: string,
  options: { draft?: boolean; marker?: string } = {},
): SyntheticEntry {
  return {
    id,
    data: {
      draft: options.draft ?? false,
      marker: options.marker ?? id,
    },
  };
}

function createPublishedEntry(
  id: string,
  publishedAt: Date,
  options: { draft?: boolean; marker?: string } = {},
): PublishedSyntheticEntry {
  return {
    id,
    data: {
      draft: options.draft ?? false,
      publishedAt,
      marker: options.marker ?? id,
    },
  };
}

describe('isPublicEntry', () => {
  it.each([
    ['published in the past', new Date(NOW.getTime() - 1), true],
    ['published exactly at now', new Date(NOW), true],
    ['published 1ms in the future', new Date(NOW.getTime() + 1), false],
  ])('returns %s as %s', (_description, publishedAt, expected) => {
    expect(isPublicEntry(createPublishedEntry('entry', publishedAt), NOW)).toBe(expected);
  });

  it('rejects a draft with a past publication instant', () => {
    expect(
      isPublicEntry(
        createPublishedEntry('draft', new Date(NOW.getTime() - 1), { draft: true }),
        NOW,
      ),
    ).toBe(false);
  });

  it('rejects a draft without a publication instant', () => {
    expect(isPublicEntry(createEntry('undated-draft', { draft: true }), NOW)).toBe(false);
  });

  it('rejects a non-draft without a publication instant', () => {
    expect(isPublicEntry(createEntry('undated'), NOW)).toBe(false);
  });

  it('throws an actionable error for an invalid current instant', () => {
    expect(() => isPublicEntry(createPublishedEntry('entry', NOW), new Date(Number.NaN))).toThrow(
      'Invalid current publication instant: "now" must be a valid Date.',
    );
  });

  it('narrows publishedAt while preserving additional data', () => {
    const entry: SyntheticEntry = createPublishedEntry('typed-entry', NOW, {
      marker: 'preserved',
    });

    if (!isPublicEntry(entry, NOW)) {
      throw new Error('Expected the synthetic entry to be public.');
    }

    expectTypeOf(entry.data.publishedAt).toEqualTypeOf<Date>();
    expect(entry.data.marker).toBe('preserved');
  });
});

describe('filterPublicEntries', () => {
  it('returns only public entries without mutating the input or its entries', () => {
    const past = createPublishedEntry('past', new Date(NOW.getTime() - 1));
    const draft = createPublishedEntry('draft', new Date(NOW.getTime() - 1), { draft: true });
    const future = createPublishedEntry('future', new Date(NOW.getTime() + 1));
    const undated = createEntry('undated');
    const entries = [past, draft, future, undated] satisfies PublicationEntry[];
    const originalEntries = entries.map((entry) => ({
      id: entry.id,
      data: { ...entry.data },
    }));

    const result = filterPublicEntries(entries, NOW);

    expect(result).toEqual([past]);
    expect(result[0]).toBe(past);
    expectTypeOf(result[0]!.data.publishedAt).toEqualTypeOf<Date>();
    expect(entries.map((entry) => ({ id: entry.id, data: { ...entry.data } }))).toEqual(
      originalEntries,
    );
  });

  it('returns an empty array for empty input', () => {
    const entries: SyntheticEntry[] = [];
    const result = filterPublicEntries(entries, NOW);

    expect(result).toEqual([]);
    expect(result).not.toBe(entries);
  });
});

describe('sortPublishedEntries', () => {
  it('sorts newest first, oldest last, and equal timestamps by ASCII ID order', () => {
    const oldest = createPublishedEntry('oldest', new Date('2025-01-01T00:00:00Z'));
    const alpha = createPublishedEntry('alpha', new Date('2026-01-01T00:00:00Z'));
    const beta = createPublishedEntry('beta', new Date('2026-01-01T00:00:00Z'));
    const gamma = createPublishedEntry('gamma', new Date('2026-01-01T00:00:00Z'));
    const newest = createPublishedEntry('newest', new Date('2026-08-05T00:00:00Z'));
    const entries = [oldest, gamma, newest, beta, alpha];
    const originalOrder = [...entries];

    const result = sortPublishedEntries(entries);

    expect(result.map((entry) => entry.id)).toEqual(['newest', 'alpha', 'beta', 'gamma', 'oldest']);
    expect(result).not.toBe(entries);
    expect(entries).toEqual(originalOrder);
  });

  it('returns a new empty array for empty input', () => {
    const entries: PublishedSyntheticEntry[] = [];
    const result = sortPublishedEntries(entries);

    expect(result).toEqual([]);
    expect(result).not.toBe(entries);
  });

  it('returns a new array containing a single entry', () => {
    const entry = createPublishedEntry('only-entry', NOW);
    const entries = [entry];
    const result = sortPublishedEntries(entries);

    expect(result).toEqual([entry]);
    expect(result).not.toBe(entries);
  });
});
