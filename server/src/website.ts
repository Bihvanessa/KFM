import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Hono } from 'hono';
import { serveStatic } from '@hono/node-server/serve-static';

/** The built website (npm run build → website/dist), served by this same server in production. */
export const WEBSITE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../website/dist');

/** Vite adds a content hash to built file names (index-CgLexNqz.js): those never change. */
const HASHED = /-[A-Za-z0-9_-]{8}\.[a-z0-9]+$/i;

/**
 * Website pages and files from the same address as the API, so the sign-in cookie
 * stays first-party (no cross-site settings needed). Unknown page addresses get index.html
 * and the website's own router shows the right page; missing files get a real 404.
 */
export function serveWebsite(app: Hono) {
  if (!existsSync(resolve(WEBSITE_DIR, 'index.html'))) {
    console.error(`The website has not been built (${WEBSITE_DIR} is missing). Run: npm run build`);
    return false;
  }

  const cacheFor = (found: string) => {
    const path = found.replace(/\.(br|gz|zst)$/, ''); // the compressed copy of index-abc.js is index-abc.js.br
    return path.endsWith('.html')
      ? 'no-cache' // always check for a new version of the page itself
      : HASHED.test(path)
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=86400'; // photos and the clip with fixed names: one day
  };

  app.use(
    '*',
    serveStatic({
      root: WEBSITE_DIR,
      precompressed: true, // .br / .gz files made at build time
      onFound: (path, c) => {
        c.header('Cache-Control', cacheFor(path));
      },
    }),
  );

  // Page addresses (/sermons, /events/abc, /team-portal …) → the website app.
  app.get('*', async (c, next) => {
    if (c.req.path.startsWith('/api/') || /\.[a-z0-9]+$/i.test(c.req.path)) return next();
    return serveStatic({
      root: WEBSITE_DIR,
      precompressed: true,
      path: 'index.html',
      onFound: (_p, ctx) => {
        ctx.header('Cache-Control', 'no-cache');
      },
    })(c, next);
  });
  return true;
}
