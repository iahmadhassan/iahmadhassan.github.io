import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const isDirectExecution =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  const rawSiteUrl = process.env.SITE_URL?.trim();

  try {
    const url = parseReleaseSiteUrl(rawSiteUrl);
    console.log(`Release SITE_URL verified: ${url.origin}`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

export function parseReleaseSiteUrl(value) {
  if (!value) {
    throw new Error(
      'SITE_URL is required for release builds. Example: SITE_URL=https://example.com pnpm release:check',
    );
  }

  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error('SITE_URL must be an absolute HTTPS URL.');
  }

  if (url.protocol !== 'https:') {
    throw new Error('SITE_URL must use https for release builds.');
  }

  if (url.username || url.password) {
    throw new Error('SITE_URL must not contain credentials.');
  }

  if (url.search || url.hash) {
    throw new Error('SITE_URL must not contain a query string or hash fragment.');
  }

  if (
    url.hostname === 'localhost' ||
    url.hostname === '127.0.0.1' ||
    url.hostname === '0.0.0.0' ||
    url.hostname === 'portfolio.invalid' ||
    url.hostname.endsWith('.invalid')
  ) {
    throw new Error('SITE_URL must be a real production hostname, not localhost or .invalid.');
  }

  url.pathname = '/';

  return url;
}
