import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { createRobotsTxt } from '../../src/lib/seo/robots';
import { serializeJsonLd } from '../../src/lib/seo/json-ld';

const REPOSITORY_ROOT = fileURLToPath(new URL('../..', import.meta.url));

describe('SEO metadata source contract', () => {
  it('centralizes core metadata in BaseLayout', () => {
    const baseLayout = readSource('src/layouts/BaseLayout.astro');

    expect(baseLayout).toContain('<link rel="canonical"');
    expect(baseLayout).toContain('<link rel="sitemap" href="/sitemap-index.xml"');
    expect(baseLayout).toContain('type="application/rss+xml"');
    expect(baseLayout).toContain('property="og:site_name"');
    expect(baseLayout).toContain('property="og:title"');
    expect(baseLayout).toContain('property="og:description"');
    expect(baseLayout).toContain('property="og:url"');
    expect(baseLayout).toContain('name="twitter:card"');
    expect(baseLayout).toContain('name="robots" content="noindex,follow"');
    expect(baseLayout).not.toContain('name="keywords"');
  });

  it('uses article metadata and Writing heroImage only on Writing detail', () => {
    const writingDetail = readSource('src/pages/writing/[id].astro');

    expect(writingDetail).toContain("ogType: 'article'");
    expect(writingDetail).toContain('articleMeta');
    expect(writingDetail).toContain('BlogPosting');
    expect(writingDetail).toContain('socialImage: data.heroImage');
    expect(writingDetail).toContain('canonicalUrl: data.canonicalUrl');
  });

  it('keeps search noindex and Pagefind assets scoped to the Search page', () => {
    const searchPage = readSource('src/pages/search.astro');
    const baseLayout = readSource('src/layouts/BaseLayout.astro');

    expect(searchPage).toContain('noindex');
    expect(searchPage).toContain('/pagefind/pagefind-component-ui.css');
    expect(searchPage).toContain('/pagefind/pagefind-component-ui.js');
    expect(searchPage).toContain('<pagefind-searchbox');
    expect(searchPage).toContain('data-pagefind-ignore="all"');
    expect(baseLayout).not.toContain('/pagefind/pagefind-component-ui.js');
  });

  it('escapes JSON-LD safely without changing valid JSON data', () => {
    const json = serializeJsonLd({
      '@context': 'https://schema.org',
      name: 'Synthetic <Name>',
    });

    expect(json).toContain('\\u003cName>');
    expect(JSON.parse(json)).toEqual({
      '@context': 'https://schema.org',
      name: 'Synthetic <Name>',
    });
  });
});

describe('robots endpoint contract', () => {
  it('disallows crawling for the placeholder origin', () => {
    const text = createRobotsTxt(new URL('https://portfolio.invalid'));

    expect(text).toContain('User-agent: *');
    expect(text).toContain('Disallow: /');
    expect(text).not.toContain('Sitemap:');
  });

  it('allows crawling and emits sitemap for a real origin', () => {
    const text = createRobotsTxt(new URL('https://portfolio.example.com'));

    expect(text).toContain('Allow: /');
    expect(text).toContain('Sitemap: https://portfolio.example.com/sitemap-index.xml');
  });
});

function readSource(path: string): string {
  return readFileSync(resolve(REPOSITORY_ROOT, path), 'utf8');
}
