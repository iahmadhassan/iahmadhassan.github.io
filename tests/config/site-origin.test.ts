import { describe, expect, it } from 'vitest';

import {
  DEV_SITE_ORIGIN,
  isPlaceholderSiteOrigin,
  parseSiteOrigin,
  resolveSiteOrigin,
} from '../../src/config/site-origin';
import { parseReleaseSiteUrl } from '../../scripts/verify-site-origin.mjs';

describe('site origin resolution', () => {
  it('uses the deterministic placeholder when SITE_URL is absent', () => {
    const origin = resolveSiteOrigin(undefined);

    expect(origin.href).toBe(DEV_SITE_ORIGIN);
    expect(origin.isPlaceholder).toBe(true);
  });

  it('normalizes a valid production origin to URL origin', () => {
    const origin = resolveSiteOrigin(' https://example.com/path/ ');

    expect(origin.href).toBe('https://example.com');
    expect(origin.isPlaceholder).toBe(false);
  });

  it('rejects non-HTTPS real production origins', () => {
    expect(() => resolveSiteOrigin('http://example.com')).toThrow(/https/i);
  });

  it('rejects credentials, query strings, and hash fragments', () => {
    expect(() => parseSiteOrigin('https://user@example.com')).toThrow(/credentials/i);
    expect(() => parseSiteOrigin('https://example.com?x=1')).toThrow(/query/i);
    expect(() => parseSiteOrigin('https://example.com#top')).toThrow(/hash/i);
  });

  it('identifies reserved placeholder origins', () => {
    expect(isPlaceholderSiteOrigin('https://portfolio.invalid')).toBe(true);
    expect(isPlaceholderSiteOrigin('https://preview.invalid')).toBe(true);
    expect(isPlaceholderSiteOrigin('https://example.com')).toBe(false);
  });
});

describe('release origin guard', () => {
  it('fails when SITE_URL is missing', () => {
    expect(() => parseReleaseSiteUrl(undefined)).toThrow(/SITE_URL is required/);
  });

  it('fails for the placeholder origin', () => {
    expect(() => parseReleaseSiteUrl('https://portfolio.invalid')).toThrow(
      /real production hostname/,
    );
  });

  it('fails for localhost and non-HTTPS origins', () => {
    expect(() => parseReleaseSiteUrl('https://localhost')).toThrow(/real production hostname/);
    expect(() => parseReleaseSiteUrl('http://example.com')).toThrow(/https/);
  });

  it('accepts a synthetic real-looking HTTPS origin', () => {
    const url = parseReleaseSiteUrl('https://portfolio.example.com/path/');

    expect(url.origin).toBe('https://portfolio.example.com');
    expect(url.pathname).toBe('/');
  });
});
