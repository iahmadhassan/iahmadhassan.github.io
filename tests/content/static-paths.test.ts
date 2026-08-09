import { describe, expect, expectTypeOf, it } from 'vitest';

import { filterPublicEntries, type PublicationEntry } from '../../src/lib/content/publication';
import { createEntryStaticPaths, type EntryStaticPath } from '../../src/lib/content/static-paths';

type SyntheticEntry = PublicationEntry<{
  draft: boolean;
  publishedAt?: Date;
  marker: string;
}>;

const NOW = new Date('2026-08-10T00:00:00+05:00');

describe('createEntryStaticPaths', () => {
  it('maps entry IDs to params and preserves entries in props', () => {
    const first = createEntry('first', NOW);
    const second = createEntry('second', new Date(NOW.getTime() - 1));

    const result = createEntryStaticPaths([first, second]);

    expect(result).toEqual([
      { params: { id: 'first' }, props: { entry: first } },
      { params: { id: 'second' }, props: { entry: second } },
    ]);
    expect(result[0]!.props.entry).toBe(first);
    expectTypeOf(result).toEqualTypeOf<EntryStaticPath<SyntheticEntry>[]>();
  });

  it('returns a fresh empty array for empty input', () => {
    const entries: SyntheticEntry[] = [];
    const result = createEntryStaticPaths(entries);

    expect(result).toEqual([]);
    expect(result).not.toBe(entries);
  });

  it('preserves input order', () => {
    const entries = [createEntry('charlie', NOW), createEntry('alpha', NOW)];

    expect(createEntryStaticPaths(entries).map((path) => path.params.id)).toEqual([
      'charlie',
      'alpha',
    ]);
  });

  it('rejects duplicate route IDs', () => {
    expect(() =>
      createEntryStaticPaths([createEntry('duplicate', NOW), createEntry('duplicate', NOW)]),
    ).toThrow('Duplicate static route ID "duplicate".');
  });

  it('creates paths only after publication filtering excludes forbidden entries', () => {
    const publicEntry = createEntry('public', NOW);
    const draft = createEntry('draft', new Date(NOW.getTime() - 1), true);
    const scheduled = createEntry('scheduled', new Date(NOW.getTime() + 1));
    const undated = createEntry('undated');

    const publicEntries = filterPublicEntries([publicEntry, draft, scheduled, undated], NOW);
    const paths = createEntryStaticPaths(publicEntries);

    expect(paths.map((path) => path.params.id)).toEqual(['public']);
  });
});

function createEntry(id: string, publishedAt?: Date, draft = false): SyntheticEntry {
  return {
    id,
    data: {
      draft,
      marker: id,
      ...(publishedAt === undefined ? {} : { publishedAt }),
    },
  };
}
