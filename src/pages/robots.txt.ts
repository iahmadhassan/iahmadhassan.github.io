import type { APIRoute } from 'astro';

import { createRobotsTxt } from '../lib/seo/robots';

export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL('https://portfolio.invalid');
  const body = createRobotsTxt(origin);

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
