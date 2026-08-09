import { describe, expect, it } from 'vitest';

import { getBuildPublicationInstant } from '../../src/lib/content/build-time';

describe('getBuildPublicationInstant', () => {
  it('returns a valid finite Date', () => {
    const instant = getBuildPublicationInstant();

    expect(instant).toBeInstanceOf(Date);
    expect(Number.isFinite(instant.getTime())).toBe(true);
  });

  it('returns the same epoch in distinct Date objects', () => {
    const first = getBuildPublicationInstant();
    const second = getBuildPublicationInstant();

    expect(second.getTime()).toBe(first.getTime());
    expect(second).not.toBe(first);
  });

  it('does not expose the stored epoch to mutation', () => {
    const original = getBuildPublicationInstant();
    const expectedEpoch = original.getTime();

    original.setTime(0);

    const afterMutation = getBuildPublicationInstant();
    expect(afterMutation.getTime()).toBe(expectedEpoch);
    expect(afterMutation).not.toBe(original);
  });
});
