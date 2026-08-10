import rss from '@astrojs/rss';
import type { APIContext } from 'astro';

import { siteConfig } from '../config/site';
import { getBuildPublicationInstant } from '../lib/content/build-time';
import { getPublicWriting } from '../lib/content/queries';

export async function GET(context: APIContext) {
  const buildInstant = getBuildPublicationInstant();
  const entries = await getPublicWriting(buildInstant);

  return rss({
    title: `${siteConfig.name} — Writing`,
    description: siteConfig.description,
    site: context.site ?? new URL('https://portfolio.invalid'),
    customData: '<language>en</language>',
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.publishedAt,
      link: `/writing/${entry.id}/`,
    })),
  });
}
