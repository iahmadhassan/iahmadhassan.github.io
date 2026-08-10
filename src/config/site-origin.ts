export const DEV_SITE_ORIGIN = 'https://portfolio.invalid' as const;

export interface SiteOrigin {
  href: string;
  url: URL;
  isPlaceholder: boolean;
}

export function resolveSiteOrigin(value: string | undefined): SiteOrigin {
  const rawValue = value?.trim() || DEV_SITE_ORIGIN;
  const url = parseSiteOrigin(rawValue);
  const isPlaceholder = isPlaceholderSiteOrigin(url);

  if (!isPlaceholder && url.protocol !== 'https:') {
    throw new Error('SITE_URL must use https for production origins.');
  }

  return {
    href: url.origin,
    url,
    isPlaceholder,
  };
}

export function isPlaceholderSiteOrigin(value: URL | string): boolean {
  const url = typeof value === 'string' ? parseSiteOrigin(value) : value;

  return url.hostname === 'portfolio.invalid' || url.hostname.endsWith('.invalid');
}

export function parseSiteOrigin(value: string): URL {
  const trimmedValue = value.trim();

  if (trimmedValue.length === 0) {
    throw new Error('SITE_URL must not be empty.');
  }

  let url: URL;

  try {
    url = new URL(trimmedValue);
  } catch {
    throw new Error('SITE_URL must be an absolute URL.');
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('SITE_URL must use http or https.');
  }

  if (url.username !== '' || url.password !== '') {
    throw new Error('SITE_URL must not contain credentials.');
  }

  if (url.search !== '') {
    throw new Error('SITE_URL must not contain a query string.');
  }

  if (url.hash !== '') {
    throw new Error('SITE_URL must not contain a hash fragment.');
  }

  if (url.hostname.length === 0) {
    throw new Error('SITE_URL must include a hostname.');
  }

  url.pathname = '/';

  return url;
}

export function resolveSiteOriginHref(value: string | undefined): string {
  return resolveSiteOrigin(value).href;
}
