import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';

import {
  filterPublicEntries,
  sortPublishedEntries,
  type PublicationData,
  type PublicationEntry,
} from './publication';

type PublicCollectionEntry<TCollection extends CollectionKey> = CollectionEntry<TCollection> & {
  data: CollectionEntry<TCollection>['data'] & { publishedAt: Date };
};

type PublicationCompatibleCollectionEntry<TCollection extends CollectionKey> =
  CollectionEntry<TCollection> & PublicationEntry<PublicationData>;

export function getPublicWork(now: Date): Promise<PublicCollectionEntry<'work'>[]> {
  return getPublicCollection('work', now);
}

export function getPublicWriting(now: Date): Promise<PublicCollectionEntry<'writing'>[]> {
  return getPublicCollection('writing', now);
}

export function getPublicResearch(now: Date): Promise<PublicCollectionEntry<'research'>[]> {
  return getPublicCollection('research', now);
}

async function getPublicCollection<TCollection extends CollectionKey>(
  collection: TCollection,
  now: Date,
): Promise<PublicCollectionEntry<TCollection>[]> {
  const entries = await getCollection(collection);
  // Astro's generated schema output uses `publishedAt?: Date | undefined`, while
  // the Phase 2 utility uses the equivalent stricter exact-optional spelling.
  const publicationEntries = entries as PublicationCompatibleCollectionEntry<TCollection>[];
  const publicEntries = filterPublicEntries(publicationEntries, now);
  const sortableEntries = publicEntries as PublicationEntry<
    PublicationData & { publishedAt: Date }
  >[];

  return sortPublishedEntries(sortableEntries) as PublicCollectionEntry<TCollection>[];
}
