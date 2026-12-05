import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import rsvpHandler from './api/wedding.js';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const key of ['GOOGLE_SCRIPT_URL', 'RSVP_TOKEN']) {
    if (env[key]) process.env[key] = env[key];
  }
  // Absolute origin for Open Graph links. Vercel exposes the production domain at build time.
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const siteUrl = (env.SITE_URL || (vercelHost ? `https://${vercelHost}` : '')).replace(/\/$/, '');
  return {
    build: {
      rollupOptions: { input: { main: resolve(process.cwd(), 'index.html'), haTinh: resolve(process.cwd(), 'ha-tinh.html') } },
    },
    plugins: [react(), tailwindcss(), {
      name: 'site-url',
      transformIndexHtml: html => html.replaceAll('%SITE_URL%', siteUrl),
    }, {
      name: 'local-rsvp-api',
      configureServer(server) {
        server.middlewares.use('/api/wedding', async (req, res) => {
          res.status = (code) => { res.statusCode = code; return res; };
          res.json = (data) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); return res; };
          try {
            let body = '';
            for await (const chunk of req) {
              body += chunk;
              if (Buffer.byteLength(body) > 16384) return res.status(413).json({ message: 'Dữ liệu quá lớn.' });
            }
            req.body = body;
            await rsvpHandler(req, res);
          } catch {
            res.status(400).json({ message: 'Không thể đọc dữ liệu gửi.' });
          }
        });
      },
    }],
  };
});
