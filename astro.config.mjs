import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

const site = resolveAstroSite(process.env.SITE_URL);

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\/+$/, '') || '/';

        return pathname !== '/404' && pathname !== '/404.html' && pathname !== '/search';
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

function resolveAstroSite(value) {
  const rawValue = value?.trim() || 'https://portfolio.invalid';
  const url = new URL(rawValue);

  if (url.username || url.password) {
    throw new Error('SITE_URL must not contain credentials.');
  }

  if (url.search || url.hash) {
    throw new Error('SITE_URL must not contain a query string or hash fragment.');
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('SITE_URL must use http or https.');
  }

  if (!url.hostname.endsWith('.invalid') && url.protocol !== 'https:') {
    throw new Error('SITE_URL must use https for production origins.');
  }

  return url.origin;
}
