# Deployment

This portfolio builds as a fully static Astro site. The deployable output is `dist/`.

## Requirements

- Node.js 22
- pnpm 11.18.0
- A final HTTPS production origin configured through `SITE_URL`

## Production origin

Set `SITE_URL` to the exact final origin:

```sh
SITE_URL=https://your-real-domain.example
```

Do not deploy placeholder-origin output as final production. When `SITE_URL` is missing, the normal
build uses the safe placeholder origin `https://portfolio.invalid`, and `robots.txt` disallows
crawling.

The production origin drives:

- canonical URLs
- Open Graph URLs
- sitemap URLs
- robots.txt sitemap discovery
- RSS site links

## Validation

Run the release check before deployment:

```sh
SITE_URL=https://your-real-domain.example pnpm release:check
```

`release:check` requires a real HTTPS origin, rejects `.invalid` and localhost origins, validates
the app, builds the static site, indexes Pagefind search, and audits generated output.

## Build output

The final deployable directory is:

```text
dist/
```

The architecture is:

- static Astro HTML/CSS
- Pagefind static browser search bundle under `dist/pagefind/`
- no application server
- no database
- no CMS runtime
- no authentication
- no analytics

## Generic deployment process

1. Choose a static host.
2. Configure `SITE_URL` to the final HTTPS origin in the deployment environment.
3. Run `SITE_URL=https://your-real-domain.example pnpm release:check`.
4. Deploy `dist/`.
5. Verify the final origin:
   - canonical URLs use the real domain
   - `robots.txt` allows crawling
   - `sitemap-index.xml` is reachable
   - `rss.xml` is reachable
   - `/search` loads Pagefind search
   - `/404.html` emits `noindex`
   - no `portfolio.invalid` output remains
   - no localhost output remains

Common static hosts such as Vercel, Netlify, Cloudflare Pages, or static object/CDN hosting can serve
this output. Provider-specific configuration and security headers should be added only after the
host is selected.

## Release checklist

- `SITE_URL` set to the real HTTPS origin
- `pnpm release:check` green
- real canonical URL confirmed
- robots allows crawling
- sitemap reachable
- RSS reachable
- Search works
- 404 noindex
- no `portfolio.invalid` output
- no localhost output

## GitHub Pages

The live site is deployed from the public `iahmadhassan/iahmadhassan.github.io` repository, not from
the private `Portfolio` repository. Both hold the same source. Pushing to `Portfolio` runs CI only;
to publish, push the same commit to the user-site repository:

```sh
git push pages master
```

There, the `Deploy to GitHub Pages` workflow runs the production release check with
`SITE_URL=https://iahmadhassan.github.io`, then publishes the generated `dist/` artifact with the
official Pages actions. The workflow is skipped in every other repository. In the user-site
repository's **Settings → Pages**, set the build and deployment source to **GitHub Actions**. Do not
select branch-root/Jekyll publishing; the repository contains Astro source rather than a prebuilt
website.

The `iahmadhassan.github.io` user-site repository is served from the domain root, so the site's
root-relative links and asset paths remain valid without an Astro `base` prefix.
