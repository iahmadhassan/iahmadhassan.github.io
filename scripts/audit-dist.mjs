import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = resolve(ROOT, 'dist');
const releaseMode = process.argv.includes('--release');
const errors = [];
let htmlFiles = [];

if (!existsSync(DIST)) {
  fail('dist/ does not exist. Run pnpm build first.');
  finish();
}

const files = listFiles(DIST);
htmlFiles = files.filter((file) => file.endsWith('.html'));
const textByFile = new Map(files.map((file) => [file, readFileSync(file, 'utf8')]));
const allOutputText = [...textByFile.values()].join('\n');

for (const file of htmlFiles) {
  auditHtmlFile(file, textByFile.get(file) ?? '');
}

auditGeneratedArtifacts();
auditSitemap();
auditRobots();
auditHydration();
auditForbiddenOutput();

finish();

function auditHtmlFile(file, html) {
  const label = relative(DIST, file);

  if (!/^<!doctype html>/i.test(html)) fail(`${label}: missing doctype.`);
  if (!/<html\b[^>]*\blang="en"/i.test(html)) fail(`${label}: missing html lang="en".`);
  if (!/<meta\s+charset="UTF-8"\s*\/?>/i.test(html)) fail(`${label}: missing UTF-8 charset.`);
  if (!/<meta\b[^>]*name="viewport"[^>]*>/i.test(html)) fail(`${label}: missing viewport meta.`);
  if (!/<title>[^<]+<\/title>/i.test(html)) fail(`${label}: missing non-empty title.`);
  if (!/<meta\b[^>]*name="description"[^>]*content="[^"]+"[^>]*>/i.test(html)) {
    fail(`${label}: missing meta description.`);
  }

  const h1Count = matchAll(html, /<h1\b/gi).length;
  if (h1Count !== 1) fail(`${label}: expected exactly one h1, found ${h1Count}.`);

  const canonicalCount = matchAll(html, /<link\b[^>]*rel="canonical"[^>]*>/gi).length;
  if (canonicalCount !== 1) {
    fail(`${label}: expected exactly one canonical link, found ${canonicalCount}.`);
  }

  auditDuplicateIds(label, html);
  auditInternalLinks(label, html);
  auditSameDocumentFragments(label, html);
}

function auditDuplicateIds(label, html) {
  const ids = matchAll(html, /\sid="([^"]+)"/g).map((match) => match[1]);
  const seen = new Set();
  const duplicates = new Set();

  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }

  if (duplicates.size > 0) {
    fail(`${label}: duplicate IDs found: ${[...duplicates].join(', ')}.`);
  }
}

function auditInternalLinks(label, html) {
  const urls = [
    ...matchAll(html, /\shref="([^"]+)"/g).map((match) => match[1]),
    ...matchAll(html, /\ssrc="([^"]+)"/g).map((match) => match[1]),
  ];

  for (const rawUrl of urls) {
    if (rawUrl.startsWith('javascript:')) {
      fail(`${label}: javascript URL found: ${rawUrl}.`);
      continue;
    }

    if (
      rawUrl.startsWith('#') ||
      rawUrl.startsWith('mailto:') ||
      rawUrl.startsWith('tel:') ||
      rawUrl.startsWith('http:') ||
      rawUrl.startsWith('https:') ||
      rawUrl.startsWith('data:') ||
      !rawUrl.startsWith('/')
    ) {
      continue;
    }

    const target = rawUrl.split('#')[0]?.split('?')[0] ?? rawUrl;
    if (target === '') continue;

    if (!resolveOutputTarget(target)) {
      fail(`${label}: broken internal target ${rawUrl}.`);
    }
  }
}

function auditSameDocumentFragments(label, html) {
  const ids = new Set(matchAll(html, /\sid="([^"]+)"/g).map((match) => match[1]));
  const fragments = matchAll(html, /\shref="#([^"]+)"/g).map((match) =>
    decodeURIComponent(match[1]),
  );

  for (const fragment of fragments) {
    if (!ids.has(fragment)) {
      fail(`${label}: same-document fragment #${fragment} has no matching ID.`);
    }
  }
}

function auditGeneratedArtifacts() {
  if (!existsSync(resolve(DIST, 'robots.txt'))) fail('dist/robots.txt does not exist.');
  if (!existsSync(resolve(DIST, 'rss.xml'))) fail('dist/rss.xml does not exist.');
  if (!existsSync(resolve(DIST, 'sitemap-index.xml')))
    fail('dist/sitemap-index.xml does not exist.');
  if (!existsSync(resolve(DIST, 'search/index.html')))
    fail('dist/search/index.html does not exist.');
}

function auditSitemap() {
  const sitemapFiles = files.filter((file) => file.endsWith('.xml') && file.includes('sitemap'));
  const sitemapText = sitemapFiles.map((file) => textByFile.get(file) ?? '').join('\n');

  if (
    !sitemapText.includes('/work') ||
    !sitemapText.includes('/writing') ||
    !sitemapText.includes('/research')
  ) {
    fail('sitemap output does not include expected public index routes.');
  }

  if (sitemapText.includes('/search')) fail('sitemap output must not include /search.');
  if (sitemapText.includes('/404')) fail('sitemap output must not include /404.');
}

function auditRobots() {
  const robots = textByFile.get(resolve(DIST, 'robots.txt')) ?? '';

  if (allOutputText.includes('portfolio.invalid')) {
    if (!robots.includes('Disallow: /')) {
      fail('placeholder-origin build must disallow crawling in robots.txt.');
    }
  } else if (!robots.includes('Allow: /') || !robots.includes('Sitemap: ')) {
    fail('real-origin robots.txt must allow crawling and include sitemap.');
  }
}

function auditHydration() {
  if (/astro-island|client:[A-Za-z]/.test(allOutputText)) {
    fail('Astro island or client hydration marker found in output.');
  }
}

function auditForbiddenOutput() {
  const forbiddenAlways = [
    'localhost',
    '127.0.0.1',
    'SYNTHETIC_PUBLISHING_BODY_MARKER',
    'synthetic-publishing-proof',
  ];

  for (const marker of forbiddenAlways) {
    if (allOutputText.includes(marker)) fail(`forbidden output marker found: ${marker}.`);
  }

  if (releaseMode && allOutputText.includes('portfolio.invalid')) {
    fail('release output must not contain portfolio.invalid.');
  }
}

function resolveOutputTarget(pathname) {
  const decodedPathname = decodeURI(pathname);
  const normalizedPathname =
    decodedPathname === '/' ? '/index.html' : decodedPathname.replace(/\/+$/, '');
  const direct = resolve(DIST, `.${normalizedPathname}`);
  const index = resolve(DIST, `.${normalizedPathname}/index.html`);
  const html = resolve(DIST, `.${normalizedPathname}.html`);

  return [direct, index, html].some((candidate) => {
    if (!candidate.startsWith(DIST)) return false;
    if (!existsSync(candidate)) return false;
    if (extname(candidate) === '' && !candidate.endsWith('index.html')) return false;
    return true;
  });
}

function listFiles(root) {
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(root, entry.name);

    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

function matchAll(value, pattern) {
  return [...value.matchAll(pattern)];
}

function fail(message) {
  errors.push(message);
}

function finish() {
  if (errors.length > 0) {
    console.error(`dist audit failed with ${errors.length} issue(s):`);
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log(`dist audit passed (${htmlFiles.length} HTML file(s), release=${releaseMode}).`);
}
