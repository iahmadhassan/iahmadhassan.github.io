type EntryWithId = {
  id: string;
};

export type EntryStaticPath<TEntry extends EntryWithId> = {
  params: {
    id: string;
  };
  props: {
    entry: TEntry;
  };
};

export function createEntryStaticPaths<TEntry extends EntryWithId>(
  entries: readonly TEntry[],
): EntryStaticPath<TEntry>[] {
  const seenIds = new Set<string>();

  return entries.map((entry) => {
    if (seenIds.has(entry.id)) {
      throw new Error(`Duplicate static route ID "${entry.id}".`);
    }

    seenIds.add(entry.id);

    return {
      params: { id: entry.id },
      props: { entry },
    };
  });
}
