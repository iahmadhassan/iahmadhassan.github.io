import { describe, expect, it } from 'vitest';

import { getRelatedEntries, type RelatedEntry } from '../../src/lib/content/related';

describe('related content ranking', () => {
  it('excludes the current entry and candidates with zero shared tags', () => {
    const current = entry('current', ['agentic-ai']);
    const candidates = [current, entry('unrelated', ['systems']), entry('related', ['agentic-ai'])];

    expect(getRelatedEntries(current, candidates).map((candidate) => candidate.id)).toEqual([
      'related',
    ]);
  });

  it('ranks more shared tags before newer publication dates', () => {
    const current = entry('current', ['agentic-ai', 'llm', 'evaluation']);
    const candidates = [
      entry('newer-one-tag', ['agentic-ai'], '2024-01-01T00:00:00Z'),
      entry('older-three-tags', ['agentic-ai', 'llm', 'evaluation'], '2020-01-01T00:00:00Z'),
    ];

    expect(getRelatedEntries(current, candidates).map((candidate) => candidate.id)).toEqual([
      'older-three-tags',
      'newer-one-tag',
    ]);
  });

  it('uses newer publishedAt for equal shared-tag counts', () => {
    const current = entry('current', ['agentic-ai']);
    const candidates = [
      entry('older', ['agentic-ai'], '2020-01-01T00:00:00Z'),
      entry('newer', ['agentic-ai'], '2024-01-01T00:00:00Z'),
    ];

    expect(getRelatedEntries(current, candidates).map((candidate) => candidate.id)).toEqual([
      'newer',
      'older',
    ]);
  });

  it('uses ID ordering for exact shared-tag and publication ties', () => {
    const current = entry('current', ['agentic-ai']);
    const candidates = [
      entry('beta', ['agentic-ai'], '2024-01-01T00:00:00Z'),
      entry('alpha', ['agentic-ai'], '2024-01-01T00:00:00Z'),
    ];

    expect(getRelatedEntries(current, candidates).map((candidate) => candidate.id)).toEqual([
      'alpha',
      'beta',
    ]);
  });

  it('limits results to three by default and supports a valid custom limit', () => {
    const current = entry('current', ['agentic-ai']);
    const candidates = [
      entry('one', ['agentic-ai'], '2024-01-04T00:00:00Z'),
      entry('two', ['agentic-ai'], '2024-01-03T00:00:00Z'),
      entry('three', ['agentic-ai'], '2024-01-02T00:00:00Z'),
      entry('four', ['agentic-ai'], '2024-01-01T00:00:00Z'),
    ];

    expect(getRelatedEntries(current, candidates).map((candidate) => candidate.id)).toEqual([
      'one',
      'two',
      'three',
    ]);
    expect(
      getRelatedEntries(current, candidates, { limit: 2 }).map((candidate) => candidate.id),
    ).toEqual(['one', 'two']);
  });

  it('rejects invalid limits', () => {
    const current = entry('current', ['agentic-ai']);
    const candidates = [entry('related', ['agentic-ai'])];

    expect(() => getRelatedEntries(current, candidates, { limit: 0 })).toThrow(/positive integer/i);
    expect(() => getRelatedEntries(current, candidates, { limit: -1 })).toThrow(
      /positive integer/i,
    );
    expect(() => getRelatedEntries(current, candidates, { limit: 1.5 })).toThrow(
      /positive integer/i,
    );
    expect(() => getRelatedEntries(current, candidates, { limit: Number.NaN })).toThrow(
      /positive integer/i,
    );
  });

  it('returns empty results for empty candidates or current entries without tags', () => {
    expect(getRelatedEntries(entry('current', ['agentic-ai']), [])).toEqual([]);
    expect(getRelatedEntries(entry('current', []), [entry('related', ['agentic-ai'])])).toEqual([]);
  });

  it('does not duplicate entries or mutate the candidate array', () => {
    const current = entry('current', ['agentic-ai']);
    const candidates = [
      entry('beta', ['agentic-ai'], '2024-01-01T00:00:00Z'),
      entry('alpha', ['agentic-ai'], '2024-01-01T00:00:00Z'),
    ];
    const snapshot = candidates.map((candidate) => ({
      id: candidate.id,
      tags: [...candidate.data.tags],
      publishedAt: candidate.data.publishedAt?.getTime(),
    }));

    expect(getRelatedEntries(current, candidates).map((candidate) => candidate.id)).toEqual([
      'alpha',
      'beta',
    ]);
    expect(candidates.map((candidate) => candidate.id)).toEqual(['beta', 'alpha']);
    expect(
      candidates.map((candidate) => ({
        id: candidate.id,
        tags: [...candidate.data.tags],
        publishedAt: candidate.data.publishedAt?.getTime(),
      })),
    ).toEqual(snapshot);
  });

  it('ranks missing publication dates after real dates for equal shared tags', () => {
    const current = entry('current', ['agentic-ai']);
    const candidates = [
      entry('missing-date', ['agentic-ai']),
      entry('real-date', ['agentic-ai'], '2020-01-01T00:00:00Z'),
    ];

    expect(getRelatedEntries(current, candidates).map((candidate) => candidate.id)).toEqual([
      'real-date',
      'missing-date',
    ]);
  });
});

function entry(id: string, tags: string[], publishedAt?: string): RelatedEntry {
  return {
    id,
    data: {
      tags,
      ...(publishedAt === undefined ? {} : { publishedAt: new Date(publishedAt) }),
    },
  };
}
