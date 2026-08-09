export type PublicationData = {
  draft: boolean;
  publishedAt?: Date;
};

export type PublicationEntry<TData extends PublicationData = PublicationData> = {
  id: string;
  data: TData;
};

export type PublicEntry<TEntry extends PublicationEntry> = TEntry & {
  data: TEntry['data'] & { publishedAt: Date };
};

export function isPublicEntry<TEntry extends PublicationEntry>(
  entry: TEntry,
  now: Date,
): entry is PublicEntry<TEntry> {
  assertValidCurrentInstant(now);
  return isEntryPublicAt(entry, now);
}

export function filterPublicEntries<TEntry extends PublicationEntry>(
  entries: readonly TEntry[],
  now: Date,
): PublicEntry<TEntry>[] {
  assertValidCurrentInstant(now);
  return entries.filter((entry): entry is PublicEntry<TEntry> => isEntryPublicAt(entry, now));
}

export function sortPublishedEntries<
  TEntry extends PublicationEntry<PublicationData & { publishedAt: Date }>,
>(entries: readonly TEntry[]): TEntry[] {
  return [...entries].sort((left, right) => {
    const publicationOrder = right.data.publishedAt.getTime() - left.data.publishedAt.getTime();

    if (publicationOrder !== 0) {
      return publicationOrder;
    }

    if (left.id < right.id) return -1;
    if (left.id > right.id) return 1;
    return 0;
  });
}

function assertValidCurrentInstant(now: Date): void {
  if (!Number.isFinite(now.getTime())) {
    throw new Error('Invalid current publication instant: "now" must be a valid Date.');
  }
}

function isEntryPublicAt<TEntry extends PublicationEntry>(
  entry: TEntry,
  now: Date,
): entry is PublicEntry<TEntry> {
  const { draft, publishedAt } = entry.data;

  return (
    !draft &&
    publishedAt !== undefined &&
    Number.isFinite(publishedAt.getTime()) &&
    publishedAt.getTime() <= now.getTime()
  );
}
