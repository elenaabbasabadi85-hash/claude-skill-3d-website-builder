import { defineConfig } from 'astro/config';
import site from './src/site.config.js';
/* Every page exists once per language: the first language at "/", the others at "/fa/" and so on. */
const routes = { name: 'language-routes', hooks: { 'astro:config:setup': ({ injectRoute }) => {
  injectRoute({ pattern: '/[...lang]', entrypoint: './src/routes/home.astro' });
  injectRoute({ pattern: '/[...lang]/about', entrypoint: './src/routes/about.astro' });
  injectRoute({ pattern: '/[...lang]/units/[slug]', entrypoint: './src/routes/unit.astro' });
} } };
// Static output: upload the "dist" folder to the root of any host.
export default defineConfig({ site: site.domain || undefined, integrations: [routes], devToolbar: { enabled: false }, vite: { build: { target: 'es2022', chunkSizeWarningLimit: 900 } } });
