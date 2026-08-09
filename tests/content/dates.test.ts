import { describe, expect, it } from 'vitest';

import {
  formatCalendarDate,
  formatCalendarRange,
  formatPublicationDate,
} from '../../src/lib/content/dates';

describe('formatPublicationDate', () => {
  it('formats publication instants in the site timezone', () => {
    expect(formatPublicationDate(new Date('2026-08-10T00:30:00+05:00'))).toBe('10 Aug 2026');
  });

  it('keeps the Lahore date when UTC is on the previous calendar day', () => {
    const instant = new Date('2026-08-09T19:30:00Z');

    expect(instant.getUTCDate()).toBe(9);
    expect(formatPublicationDate(instant)).toBe('10 Aug 2026');
  });

  it('rejects a non-finite Date', () => {
    expect(() => formatPublicationDate(new Date(Number.NaN))).toThrow(
      'Invalid publication date: expected a valid Date.',
    );
  });
});

describe('formatCalendarDate', () => {
  it.each([
    ['2026-08-05', '5 Aug 2026'],
    ['2024-02-29', '29 Feb 2024'],
    ['2000-01-01', '1 Jan 2000'],
  ])('formats %s without timezone conversion', (value, expected) => {
    expect(formatCalendarDate(value)).toBe(expected);
  });

  it.each(['2026-02-29', '2026-8-05', '2026-08-5', 'not-a-date'])('rejects %s', (value) => {
    expect(() => formatCalendarDate(value)).toThrow();
  });
});

describe('formatCalendarRange', () => {
  it('formats completed chronology', () => {
    expect(formatCalendarRange('2025-08-05', '2026-08-10')).toBe('5 Aug 2025–10 Aug 2026');
  });

  it('labels chronology without a completion date as started', () => {
    expect(formatCalendarRange('2025-08-05')).toBe('Started 5 Aug 2025');
  });

  it('rejects an invalid completion date', () => {
    expect(() => formatCalendarRange('2025-08-05', '2026-02-29')).toThrow();
  });
});
