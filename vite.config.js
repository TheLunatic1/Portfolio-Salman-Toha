/* global process */
import { createReadStream, existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { seoFallbackHtml } from './dev/seo-fallback.js';

// Puts a plain-HTML summary of the page inside #root so search engines can read
// it without running JavaScript. React replaces it when the app starts.
function seoFallbackPlugin() {
  return {
    name: 'seo-fallback',
    transformIndexHtml(html) {
      return html.replace('<div id="root"></div>', `<div id="root">${seoFallbackHtml()}</div>`);
    },
  };
}

// Runs the Vercel functions in api/ during `npm run dev` and `npm run preview`,
// so the admin panel and project list work on your own machine.
function localApiPlugin() {
  const routes = {
    '/api/seo': './api/seo.js',
    '/sitemap.xml': './api/seo.js',
    '/robots.txt': './api/seo.js',
    '/api/projects': './api/projects.js',
    '/api/admin': './api/admin.js',
    '/api/contact': './api/contact.js',
    '/api/contributions': './api/contributions.js',
  };
  const imageTypes = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };

  const attach = (middlewares) => {
    for (const [route, file] of Object.entries(routes)) {
      middlewares.use(route, (req, res) => {
        // Connect strips the mount path; the handlers expect the full URL.
        req.url = req.originalUrl || req.url;
        import(pathToFileURL(path.resolve(process.cwd(), file)).href)
          .then((mod) => mod.default(req, res))
          .catch((error) => {
            console.error(error);
            res.statusCode = 500;
            res.end('Local API error');
          });
      });
    }
    // Local-only: lets the admin panel list project folders on this computer.
    // Not part of the deployed site (see dev/local-repos.js).
    middlewares.use('/api/local-repos', (req, res) => {
      const load = (file) => import(pathToFileURL(path.resolve(process.cwd(), file)).href);
      Promise.all([load('./api/_lib/auth.js'), load('./dev/local-repos.js')])
        .then(async ([auth, local]) => {
          if (req.method !== 'GET') return auth.send(res, 405, { error: 'Method not allowed' });
          if (!auth.isAuthed(req)) return auth.send(res, 401, { error: 'Sign in first' });
          return auth.send(res, 200, await local.scanLocalRepos());
        })
        .catch((error) => {
          console.error(error);
          res.statusCode = 500;
          res.end('Local API error');
        });
    });
    // Images uploaded through the admin panel while running locally.
    middlewares.use('/uploads', (req, res, next) => {
      const name = path.basename(decodeURIComponent((req.url || '').split('?')[0]));
      const file = path.join(process.cwd(), '.data', 'uploads', name);
      const type = imageTypes[path.extname(name).toLowerCase()];
      if (!type || !existsSync(file)) return next();
      res.setHeader('Content-Type', type);
      createReadStream(file).pipe(res);
    });
  };

  return {
    name: 'local-api',
    config(_, { mode }) {
      const env = loadEnv(mode, process.cwd(), '');
      for (const key of ['ADMIN_PASSWORD', 'ADMIN_TOTP_SECRET', 'BLOB_READ_WRITE_TOKEN', 'LOCAL_REPOS_DIR']) {
        if (env[key] && !process.env[key]) process.env[key] = env[key];
      }
    },
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin(), seoFallbackPlugin()],
});
