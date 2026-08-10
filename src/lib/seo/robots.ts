import { isPlaceholderSiteOrigin } from '../../config/site-origin';

export function createRobotsTxt(site: URL): string {
  if (isPlaceholderSiteOrigin(site)) {
    return ['User-agent: *', 'Disallow: /', ''].join('\n');
  }

  return ['User-agent: *', 'Allow: /', `Sitemap: ${new URL('/sitemap-index.xml', site)}`, ''].join(
    '\n',
  );
}
