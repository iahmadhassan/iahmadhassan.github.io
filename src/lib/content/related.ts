export interface RelatedEntryData {
  tags: readonly string[];
  publishedAt?: Date;
}

export interface RelatedEntry<TData extends RelatedEntryData = RelatedEntryData> {
  id: string;
  data: TData;
}

export interface RelatedOptions {
  limit?: number;
}

const DEFAULT_RELATED_LIMIT = 3;

export function getRelatedEntries<TEntry extends RelatedEntry>(
  currentEntry: TEntry,
  candidates: readonly TEntry[],
  options: RelatedOptions = {},
): TEntry[] {
  const limit = options.limit ?? DEFAULT_RELATED_LIMIT;

  assertValidLimit(limit);

  if (currentEntry.data.tags.length === 0) {
    return [];
  }

  const currentTags = new Set(currentEntry.data.tags);

  return candidates
    .filter((candidate) => candidate.id !== currentEntry.id)
    .map((candidate) => ({
      entry: candidate,
      sharedTagCount: countSharedTags(currentTags, candidate.data.tags),
    }))
    .filter((candidate) => candidate.sharedTagCount > 0)
    .sort((left, right) => {
      const sharedTagOrder = right.sharedTagCount - left.sharedTagCount;

      if (sharedTagOrder !== 0) {
        return sharedTagOrder;
      }

      const publicationOrder =
        getPublicationTime(right.entry.data.publishedAt) -
        getPublicationTime(left.entry.data.publishedAt);

      if (publicationOrder !== 0) {
        return publicationOrder;
      }

      if (left.entry.id < right.entry.id) return -1;
      if (left.entry.id > right.entry.id) return 1;
      return 0;
    })
    .slice(0, limit)
    .map((candidate) => candidate.entry);
}

function assertValidLimit(limit: number): void {
  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error('Related content limit must be a positive integer.');
  }
}

function countSharedTags(
  currentTags: ReadonlySet<string>,
  candidateTags: readonly string[],
): number {
  return candidateTags.filter((tag) => currentTags.has(tag)).length;
}

function getPublicationTime(value: Date | undefined): number {
  if (value === undefined || !Number.isFinite(value.getTime())) {
    return Number.NEGATIVE_INFINITY;
  }

  return value.getTime();
}
