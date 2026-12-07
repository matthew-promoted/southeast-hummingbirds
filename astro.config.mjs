import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { isDraftUrl, lastmodForUrl } from './src/lib/sitemap-lastmod.mjs';
import { remarkTrailingSlash } from './src/lib/remark-trailing-slash.mjs';
import { trailingSlashRedirects } from './src/lib/trailing-slash-redirects.mjs';

import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://southernhummers.com',
  output: 'static',
  // Directory URLs in the sitemap already end with a slash. Keep that form.
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  markdown: {
    remarkPlugins: [remarkTrailingSlash],
  },
  integrations: [
    preact(),
    sitemap({
      serialize(item) {
        if (isDraftUrl(item.url)) return undefined;
        return { ...item, lastmod: lastmodForUrl(item.url) };
      },
    }),
    trailingSlashRedirects(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },

  adapter: cloudflare({ imageService: 'compile' }),
});